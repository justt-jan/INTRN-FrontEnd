import React, { useState } from 'react';
import { StyleSheet, View, Text, Pressable, Modal, ActivityIndicator, Linking } from 'react-native';
import { applyToListing } from '../services/api';

interface ApplyModalProps {
  visible: boolean;
  onClose: () => void;
  listingId: string;
  companyName: string;
  fontsLoaded: boolean;
}

export default function ApplyModal({ visible, onClose, listingId, companyName, fontsLoaded }: ApplyModalProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fonts = {
    jostBold: fontsLoaded ? 'Jost_700Bold' : 'sans-serif-condensed',
    cairoRegular: fontsLoaded ? 'Cairo_400Regular' : 'sans-serif',
  };

  const handleContinue = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const response = await applyToListing(listingId);
      const redirectUrl = response.data?.redirect_url;
      if (redirectUrl) {
        onClose();
        await Linking.openURL(redirectUrl);
      } else {
        setErrorMsg("Couldn't open this opportunity. Try again.");
      }
    } catch (error) {
      console.error('Failed to get apply redirect URL:', error);
      setErrorMsg("Couldn't open this opportunity. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setErrorMsg('');
    onClose();
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={[styles.title, { fontFamily: fonts.jostBold }]}>
            You're leaving INTRN
          </Text>
          
          <Text style={[styles.body, { fontFamily: fonts.cairoRegular }]}>
            This will open {companyName}'s website. You'll come back to your matches when you're done.
          </Text>

          {errorMsg ? (
            <Text style={[styles.errorText, { fontFamily: fonts.cairoRegular }]}>
              {errorMsg}
            </Text>
          ) : null}

          <View style={styles.buttonRow}>
            <Pressable
              onPress={handleClose}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={[styles.button, styles.buttonOutline]}
            >
              <Text style={[styles.buttonTextOutline, { fontFamily: fonts.jostBold }]}>
                Go Back
              </Text>
            </Pressable>

            <Pressable
              onPress={handleContinue}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Continue to application"
              style={[styles.button, styles.buttonFilled]}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={[styles.buttonTextFilled, { fontFamily: fonts.jostBold }]}>
                  Continue
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // semi-transparent backdrop
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContainer: {
    backgroundColor: '#F2F1EE', // background
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#926E57', // decorative flat border
    padding: 24,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  title: {
    fontSize: 18, // Jost 700 Bold 18px
    lineHeight: 23,
    color: '#402821', // text-primary
    textAlign: 'center',
    marginBottom: 12,
  },
  body: {
    fontSize: 15, // Cairo 400 Regular 15px
    lineHeight: 22,
    color: '#402821', // text-primary
    textAlign: 'center',
    marginBottom: 20,
  },
  errorText: {
    fontSize: 13,
    color: '#C0392B',
    textAlign: 'center',
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  button: {
    flex: 1,
    height: 44, // Ensures 44px touch target height
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonOutline: {
    borderWidth: 1.5,
    borderColor: '#926E57', // decorative
    backgroundColor: 'transparent',
  },
  buttonFilled: {
    backgroundColor: '#783719', // primary
  },
  buttonTextOutline: {
    fontSize: 13, // Jost 700 Bold 13px
    color: '#402821', // text-primary
  },
  buttonTextFilled: {
    fontSize: 13, // Jost 700 Bold 13px
    color: '#FFFFFF',
  },
});
