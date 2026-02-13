import { TextInput, TextInputProps, View, TouchableOpacity } from 'react-native';
import { cn } from '../../utils/cn';
import { Typography } from './Typography';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
}

export function Input({ className, label, error, ...props }: InputProps) {
    return (
        <View className="mb-4">
            {label && <Typography variant="caption" className="mb-1">{label}</Typography>}
            <TextInput
                className={cn(
                    "bg-surface-light dark:bg-surface-dark text-black dark:text-white p-3 rounded-lg border border-transparent focus:border-primary",
                    error && "border-danger",
                    className
                )}
                placeholderTextColor="#9CA3AF"
                {...props}
            />
            {error && <Typography variant="caption" color="danger">{error}</Typography>}
        </View>
    );
}

export function NumberInput({ className, ...props }: TextInputProps) {
    return (
        <TextInput
            className={cn(
                "bg-surface-light dark:bg-surface-dark text-black dark:text-white p-2 rounded text-center min-w-[60px]",
                className
            )}
            keyboardType="numeric"
            placeholderTextColor="#9CA3AF"
            {...props}
        />
    )
}
