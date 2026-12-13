import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { color } from '../theme';

export function EventImage({ uri, style, size = 28 }) {
  const [image, setImage] = useState(null);
  const status = image?.uri === uri ? image?.status : null;
  const canLoad = uri && status !== 'failed';

  return (
    <View style={[styles.frame, style]} accessible={false}>
      {status !== 'loaded' && <Ionicons name="image-outline" size={size} color={color.accent} />}
      {canLoad && (
        <Image
          key={uri}
          source={{ uri }}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
          onLoad={() => setImage({ uri, status: 'loaded' })}
          onError={() => setImage({ uri, status: 'failed' })}
          accessible={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { backgroundColor: color.mint, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
