import { Text, TextProps } from 'react-native';
import { cn } from '../utils/cn';

interface ThemedTextProps extends TextProps {
    className?: string;
    variant?: 'default' | 'title' | 'subtitle' | 'caption';
}

export function ThemedText({ className, variant = 'default', style, ...props }: ThemedTextProps) {
    const baseStyle = 'text-black dark:text-white';

    const variants = {
        default: 'text-base',
        title: 'text-2xl font-bold',
        subtitle: 'text-lg font-semibold',
        caption: 'text-sm text-gray-500 dark:text-gray-400',
    };

    return (
        <Text
            className={cn(baseStyle, variants[variant], className)}
            style={style}
            {...props}
        />
    );
}
