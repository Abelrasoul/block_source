import { useState } from 'react';
import { Image, ImageProps, StyleSheet, View } from 'react-native';
import Skeleton from '../Skeleton';

interface ImageWithLoaderProps extends ImageProps {
    className?: string;
}

const ImageWithLoader: React.FC<ImageWithLoaderProps> = ({className, style, ...props}) => {
    const [loading, setLoading] = useState(true);
    const [hasLoaded, setHasLoaded] = useState(false);

    const handleLoad = () => {
        setLoading(false);
        setHasLoaded(true);
    };

    const handleError = () => {
        setLoading(false);
        setHasLoaded(true);
    };

    return (
        <View className={`relative ${className || ''}`} style={style}>
            {loading && !hasLoaded && (
                <Skeleton width="100%" height="100%" rounded={8} style={StyleSheet.absoluteFillObject} />
            )}
            <Image
                {...props}
                className={className}
                style={style}
                onLoad={handleLoad}
                onError={handleError}
            />
        </View>
    );
};

export default ImageWithLoader;
