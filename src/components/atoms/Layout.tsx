import { View, ViewProps, SafeAreaView } from 'react-native';
import { cn } from '../../utils/cn';

export function ScreenContainer({ children, className, ...props }: ViewProps) {
    return (
        <View className={cn("flex-1 bg-background-light dark:bg-background-dark pt-12 px-4", className)} {...props}>
            {children}
        </View>
    );
}

export function Card({ children, className, ...props }: ViewProps) {
    return (
        <View className={cn("bg-surface-light dark:bg-surface-dark p-4 rounded-lg shadow-sm border border-transparent dark:border-gray-800", className)} {...props}>
            {children}
        </View>
    );
}

export function Divider({ className, ...props }: ViewProps) {
    return (
        <View className={cn("h-[1px] bg-gray-200 dark:bg-gray-800 my-2", className)} {...props} />
    );
}

export function Row({ children, className, ...props }: ViewProps) {
    return (
        <View className={cn("flex-row items-center", className)} {...props}>
            {children}
        </View>
    )
}
