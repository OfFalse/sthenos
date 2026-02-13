import { Text, TextProps } from 'react-native';
import { cn } from '../../utils/cn';

interface TypographyProps extends TextProps {
    variant?: 'display' | 'heading' | 'subheading' | 'body' | 'caption' | 'mono';
    color?: 'primary' | 'danger' | 'default' | 'surface' | 'caption';
    className?: string;
}

export function Typography({
    children,
    variant = 'body',
    color = 'default',
    className,
    ...props
}: TypographyProps) {

    const variants = {
        display: 'text-4xl font-bold',
        heading: 'text-2xl font-bold',
        subheading: 'text-lg font-semibold',
        body: 'text-base',
        caption: 'text-sm text-gray-500 dark:text-gray-400',
        mono: 'font-mono text-3xl',
    };

    const colors = {
        default: 'text-black dark:text-white',
        primary: 'text-primary',
        danger: 'text-danger',
        surface: 'text-surface-light dark:text-surface-dark',
        caption: 'text-gray-500 dark:text-gray-400',
    };

    return (
        <Text
            className={cn(variants[variant], colors[color], className)}
            {...props}
        >
            {children}
        </Text>
    );
}
