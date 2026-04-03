const CallMapping = require('../models/CallMapping');
const Booking = require('../models/Booking');
const User = require('../models/User');

// Mock virtual number pool (should be from .env or telephony provider in production)
const VIRTUAL_NUMBERS = [
  process.env.EXOTEL_VIRTUAL_NUMBER_1 || '+918000000001',
  process.env.EXOTEL_VIRTUAL_NUMBER_2 || '+918000000002',
];

/**
 * Assign a virtual number for a booking when it's accepted.
 */
async function assignNumber(bookingId) {
  try {
    const booking = await Booking.findById(bookingId).populate('userId').populate('providerId');
    if (!booking) throw new Error('Booking not found');

    const customer = booking.userId;
    // Note: Provider model references User via userId
    const providerUser = await User.findById(booking.providerId.userId || booking.providerId);
    
    if (!customer?.phone || !providerUser?.phone) {
       throw new Error('Phone numbers missing for customer or provider');
    }

    // Basic pool strategy: "First Available" or simple assignment.
    // For MVP, we assign the first number. In production, rotate to avoid conflicts.
    const virtualNumber = VIRTUAL_NUMBERS[0]; 

    // Set expiry to 24 hours after scheduling or current time (whichever is later)
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const mapping = await CallMapping.findOneAndUpdate(
      { bookingId },
      {
        customerUserId: customer._id,
        providerUserId: providerUser._id,
        customerPhone: customer.phone,
        providerPhone: providerUser.phone,
        virtualNumber,
        expiresAt,
        active: true,
      },
      { upsert: true, new: true }
    );

    return mapping;
  } catch (error) {
    console.error('Failed to assign number:', error);
    throw error;
  }
}

/**
 * Exotel Webhook: Handle incoming call to the virtual number.
 * Exotel passes "From" (the caller) and "To" (the virtual number dialed).
 */
async function handleIncomingCall(req, res) {
  const { From, To } = req.body || req.query; // Exotel might use GET or POST

  if (!From || !To) {
    return res.status(400).send('Missing "From" or "To" parameters');
  }

  try {
    // Find active mapping for this virtual number where the caller is either party
    const mapping = await CallMapping.findOne({
      virtualNumber: To,
      active: true,
      $or: [{ customerPhone: From }, { providerPhone: From }],
      expiresAt: { $gt: new Date() }
    });

    if (!mapping) {
      console.warn(`No mapping found for From:${From} To:${To}`);
      return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>');
    }

    // Identify who to call: if customer called, call provider; and vice versa.
    const destinationPhone = (From === mapping.customerPhone) 
      ? mapping.providerPhone 
      : mapping.customerPhone;

    console.log(`Forwarding call from ${From} -> ${To} -> ${destinationPhone}`);

    // Exotel Response: Dial the destination
    res.type('application/xml');
    return res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Dial>
        <Number>${destinationPhone}</Number>
    </Dial>
</Response>`);
  } catch (error) {
    console.error('Webhook processing failed:', error);
    res.type('application/xml');
    return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>');
  }
}

/**
 * Get call details for a booking UI
 */
async function getCallDetails(req, res) {
  try {
    const { bookingId } = req.params;
    const mapping = await CallMapping.findOne({ bookingId, active: true });

    if (!mapping) return res.status(404).json({ error: 'No virtual number mapping found' });

    return res.json({ virtualNumber: mapping.virtualNumber });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch call details' });
  }
}

module.exports = {
  assignNumber,
  handleIncomingCall,
  getCallDetails,
};
