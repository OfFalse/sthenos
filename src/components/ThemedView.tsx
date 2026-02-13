import { View, ViewProps } from 'react-native';
import { cn } from '../utils/cn';

interface ThemedViewProps extends ViewProps {
    className?: string;
}

export function ThemedView({ className, style, ...props }: ThemedViewProps) {
    return (
        <View
            className={cn('bg-background-light dark:bg-background-dark', className)}
            style={style}
            {...props}
        />
    );
}
