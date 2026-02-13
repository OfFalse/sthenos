import { TouchableOpacity, TouchableOpacityProps, ActivityIndicator } from 'react-native';
import { Typography } from './Typography';
import { cn } from '../../utils/cn';

interface ButtonProps extends TouchableOpacityProps {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    label: string;
    loading?: boolean;
}

export function Button({
    variant = 'primary',
    size = 'md',
    label,
    loading,
    className,
    disabled,
    ...props
}: ButtonProps) {

    const baseStyles = "flex-row items-center justify-center rounded-lg";

    const variants = {
        primary: "bg-primary",
        secondary: "bg-surface-light dark:bg-surface-dark border border-gray-200 dark:border-gray-700",
        ghost: "bg-transparent",
        danger: "bg-danger",
    };

    const sizes = {
        sm: "px-3 py-1",
        md: "px-4 py-3",
        lg: "px-6 py-4",
    };

    const textVariants = {
        primary: "font-semibold text-black", // Primary (Teal) usually has black text for contrast
        secondary: "font-semibold text-black dark:text-white",
        ghost: "font-normal text-primary",
        danger: "font-bold text-white",
    };

    return (
        <TouchableOpacity
            className={cn(baseStyles, variants[variant], sizes[size], disabled && "opacity-50", className)}
            disabled={disabled || loading}
            {...props}
        >
            {loading ? (
                <ActivityIndicator color={variant === 'primary' ? 'black' : 'white'} />
            ) : (
                <Typography className={cn(textVariants[variant])}>
                    {label}
                </Typography>
            )}
        </TouchableOpacity>
    );
}
