import { TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Typography } from '../atoms/Typography';
import { Row } from '../atoms/Layout';

interface ExerciseHeaderProps {
    name: string;
    onMenuPress?: () => void;
}

export function ExerciseHeader({ name, onMenuPress }: ExerciseHeaderProps) {
    return (
        <Row className="justify-between mb-2">
            <Typography variant="heading" className="flex-1">{name}</Typography>
            <TouchableOpacity onPress={onMenuPress} className="p-2">
                <Ionicons name="ellipsis-horizontal" size={24} color="#10deae" />
            </TouchableOpacity>
        </Row>
    );
}
