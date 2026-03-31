import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { testBackendConnection } from '../api/api';

export default function ConnectionTestScreen() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState(null);
  const [logs, setLogs] = useState([]);

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { timestamp, message, type }]);
  };

  const runTest = async () => {
    setTesting(true);
    setResult(null);
    setLogs([]);

    addLog('Starting connection test...', 'info');
    addLog(`Platform: ${Platform.OS}`, 'info');

    const testResult = await testBackendConnection();

    if (testResult.success) {
      addLog('✅ Backend connected successfully!', 'success');
      addLog(`Response: ${JSON.stringify(testResult.data)}`, 'success');
      setResult({ success: true, message: 'Connection successful!' });
    } else {
      addLog('❌ Connection failed', 'error');
      addLog(`Error: ${testResult.error}`, 'error');
      setResult({ success: false, message: testResult.error });
    }

    setTesting(false);
  };

  useEffect(() => {
    runTest();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Backend Connection Test</Text>
        <Text style={styles.subtitle}>Verify your app can reach the server</Text>
      </View>

      {result && (
        <View
          style={[
            styles.resultBox,
            result.success ? styles.successBox : styles.errorBox,
          ]}
        >
          <Text
            style={[
              styles.resultText,
              result.success ? styles.successText : styles.errorText,
            ]}
          >
            {result.success ? '✅' : '❌'} {result.message}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.button, testing && styles.buttonDisabled]}
        onPress={runTest}
        disabled={testing}
      >
        {testing ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Run Test Again</Text>
        )}
      </TouchableOpacity>

      <View style={styles.logsContainer}>
        <Text style={styles.logsTitle}>Connection Logs:</Text>
        <ScrollView style={styles.logsScroll}>
          {logs.map((log, idx) => (
            <View key={idx} style={styles.logItem}>
              <Text style={styles.logTime}>{log.timestamp}</Text>
              <Text
                style={[
                  styles.logMessage,
                  log.type === 'error' && styles.logError,
                  log.type === 'success' && styles.logSuccess,
                ]}
              >
                {log.message}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.helpBox}>
        <Text style={styles.helpTitle}>Troubleshooting:</Text>
        <Text style={styles.helpText}>
          ✓ Same WiFi (phone + laptop){'\n'}
          ✓ Backend running on port 5001{'\n'}
          ✓ Using laptop IP, not localhost{'\n'}
          ✓ Firewall disabled (if needed)
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
  },
  resultBox: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  successBox: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#22C55E',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  resultText: {
    fontSize: 16,
    fontWeight: '600',
  },
  successText: {
    color: '#15803D',
  },
  errorText: {
    color: '#B91C1C',
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  buttonDisabled: {
    backgroundColor: '#64748B',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  logsContainer: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  logsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 12,
  },
  logsScroll: {
    flex: 1,
  },
  logItem: {
    marginBottom: 8,
  },
  logTime: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
  },
  logMessage: {
    fontSize: 13,
    color: '#CBD5E1',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  logError: {
    color: '#FCA5A5',
  },
  logSuccess: {
    color: '#86EFAC',
  },
  helpBox: {
    backgroundColor: '#1E293B',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 13,
    color: '#94A3B8',
    lineHeight: 20,
  },
});
