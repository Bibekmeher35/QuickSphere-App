// ============================================================================
// FLIPKART-STYLE ANIMATIONS - IMPLEMENTATION EXAMPLES
// ============================================================================

// 1. SHIMMER LOADING EFFECT
// ============================================================================
import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function ShimmerPlaceholder({ width, height, borderRadius = 8 }) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  return (
    <View style={[styles.shimmerContainer, { width, height, borderRadius }]}>
      <Animated.View style={{ transform: [{ translateX }] }}>
        <LinearGradient
          colors={['#E1E9EE', '#F2F8FC', '#E1E9EE']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ width: width * 2, height }}
        />
      </Animated.View>
    </View>
  );
}

// 2. PRODUCT CARD WITH ANIMATIONS
// ============================================================================
import { Pressable, Image, Text } from 'react-native';

export function AnimatedProductCard({ product, onPress, onAddToCart }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    Animated.spring(fadeAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.productCard}
      >
        {!imageLoaded && <ShimmerPlaceholder width={150} height={150} />}
        <Image
          source={{ uri: product.image }}
          style={styles.productImage}
          onLoad={() => setImageLoaded(true)}
        />
        <Text style={styles.productName}>{product.name}</Text>
        <Text style={styles.productPrice}>₹{product.price}</Text>
        <AnimatedAddToCartButton onPress={() => onAddToCart(product)} />
      </Pressable>
    </Animated.View>
  );
}

// 3. ADD TO CART FLYING ANIMATION
// ============================================================================
export function useAddToCartAnimation(cartIconRef) {
  const flyingImageAnim = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const animateAddToCart = (startPosition, productImage) => {
    // Get cart icon position
    cartIconRef.current?.measure((x, y, width, height, pageX, pageY) => {
      const endPosition = { x: pageX, y: pageY };

      // Reset animations
      flyingImageAnim.setValue(startPosition);
      scaleAnim.setValue(1);
      opacityAnim.setValue(1);

      // Animate product flying to cart
      Animated.parallel([
        Animated.timing(flyingImageAnim, {
          toValue: endPosition,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 800,
          delay: 600,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Bounce cart icon
        animateCartBounce();
      });
    });
  };

  const animateCartBounce = () => {
    const cartBounce = new Animated.Value(1);
    Animated.sequence([
      Animated.spring(cartBounce, { toValue: 1.3, useNativeDriver: true }),
      Animated.spring(cartBounce, { toValue: 1, useNativeDriver: true }),
    ]).start();
  };

  return { animateAddToCart, flyingImageAnim, scaleAnim, opacityAnim };
}

// 4. STAGGERED LIST ANIMATION
// ============================================================================
export function StaggeredProductList({ products }) {
  const animations = useRef(
    products.map(() => new Animated.Value(0))
  ).current;

  useEffect(() => {
    const staggerAnimations = animations.map((anim, index) =>
      Animated.timing(anim, {
        toValue: 1,
        duration: 400,
        delay: index * 100,
        useNativeDriver: true,
      })
    );

    Animated.stagger(50, staggerAnimations).start();
  }, [products]);

  return (
    <FlatList
      data={products}
      renderItem={({ item, index }) => {
        const opacity = animations[index];
        const translateY = animations[index].interpolate({
          inputRange: [0, 1],
          outputRange: [50, 0],
        });

        return (
          <Animated.View
            style={{
              opacity,
              transform: [{ translateY }],
            }}
          >
            <ProductCard product={item} />
          </Animated.View>
        );
      }}
    />
  );
}

// 5. BOTTOM SHEET FILTER ANIMATION
// ============================================================================
import { Dimensions } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export function FilterBottomSheet({ visible, onClose, children }) {
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 100,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0.5,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <>
      <Animated.View
        style={[styles.backdrop, { opacity: backdropOpacity }]}
        onTouchEnd={onClose}
      />
      <Animated.View
        style={[
          styles.bottomSheet,
          { transform: [{ translateY }] },
        ]}
      >
        {children}
      </Animated.View>
    </>
  );
}

// 6. CAROUSEL WITH AUTO-SCROLL
// ============================================================================
export function AutoScrollCarousel({ banners }) {
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (currentIndex + 1) % banners.length;
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
      setCurrentIndex(nextIndex);
    }, 3000);

    return () => clearInterval(interval);
  }, [currentIndex, banners.length]);

  return (
    <View>
      <Animated.FlatList
        ref={flatListRef}
        data={banners}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        renderItem={({ item }) => (
          <Image source={{ uri: item.image }} style={styles.bannerImage} />
        )}
      />
      <View style={styles.dotContainer}>
        {banners.map((_, index) => {
          const inputRange = [
            (index - 1) * SCREEN_WIDTH,
            index * SCREEN_WIDTH,
            (index + 1) * SCREEN_WIDTH,
          ];

          const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.8, 1.4, 0.8],
            extrapolate: 'clamp',
          });

          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.dot,
                { transform: [{ scale }], opacity },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

// 7. WISHLIST HEART ANIMATION
// ============================================================================
export function WishlistHeartButton({ productId, isWishlisted, onToggle }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [liked, setLiked] = useState(isWishlisted);

  const handlePress = () => {
    setLiked(!liked);
    onToggle(productId);

    // Heart animation
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.5,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    // Haptic feedback
    if (Platform.OS === 'ios') {
      const { impactAsync, ImpactFeedbackStyle } = require('expo-haptics');
      impactAsync(ImpactFeedbackStyle.Medium);
    }
  };

  return (
    <Pressable onPress={handlePress}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Text style={{ fontSize: 24, color: liked ? '#FF0000' : '#999' }}>
          {liked ? '❤️' : '🤍'}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

// 8. SEARCH BAR EXPAND ANIMATION
// ============================================================================
export function AnimatedSearchBar() {
  const widthAnim = useRef(new Animated.Value(0.7)).current;
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    Animated.spring(widthAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    setIsFocused(false);
    Animated.spring(widthAnim, {
      toValue: 0.7,
      tension: 50,
      friction: 7,
      useNativeDriver: false,
    }).start();
  };

  const width = widthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['70%', '100%'],
  });

  return (
    <Animated.View style={[styles.searchContainer, { width }]}>
      <TextInput
        placeholder="Search products..."
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={styles.searchInput}
      />
      {isFocused && (
        <Pressable onPress={handleBlur}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

// 9. ORDER SUCCESS ANIMATION
// ============================================================================
export function OrderSuccessAnimation() {
  const checkmarkAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(checkmarkAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(fadeAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const scale = checkmarkAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1.2, 1],
  });

  return (
    <View style={styles.successContainer}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Text style={styles.checkmark}>✓</Text>
      </Animated.View>
      <Animated.Text style={[styles.successText, { opacity: fadeAnim }]}>
        Order Placed Successfully!
      </Animated.Text>
    </View>
  );
}

// STYLES
// ============================================================================
const styles = StyleSheet.create({
  shimmerContainer: {
    backgroundColor: '#E1E9EE',
    overflow: 'hidden',
  },
  productCard: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    margin: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2874F0',
    marginTop: 4,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 300,
  },
  bannerImage: {
    width: SCREEN_WIDTH,
    height: 200,
  },
  dotContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2874F0',
    marginHorizontal: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
  },
  cancelButton: {
    color: '#2874F0',
    fontWeight: '600',
  },
  successContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  checkmark: {
    fontSize: 80,
    color: '#00C853',
  },
  successText: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 20,
  },
});

export default {
  ShimmerPlaceholder,
  AnimatedProductCard,
  useAddToCartAnimation,
  StaggeredProductList,
  FilterBottomSheet,
  AutoScrollCarousel,
  WishlistHeartButton,
  AnimatedSearchBar,
  OrderSuccessAnimation,
};
