import React, { useState, useEffect } from 'react';
import { Switch, View, Alert } from 'react-native';
import { ScreenContainer, Card, Row, Divider } from '../components/atoms/Layout';
import { Typography } from '../components/atoms/Typography';
import { Button } from '../components/atoms/Button';
import { NumberInput } from '../components/atoms/Input';
import { useSettingsStore } from '../store/settingsStore';
import { useThemeStore } from '../store/themeStore';
import { UserStatsRepository } from '../db/repositories';
import { TouchableOpacity } from 'react-native';
import { cn } from '../utils/cn';

export default function SettingsScreen() {
    const { unitSystem, toggleUnitSystem, defaultRestSeconds, setDefaultRestSeconds } = useSettingsStore();
    const { theme, setTheme } = useThemeStore();

    // Body Weight State
    const [currentWeight, setCurrentWeight] = useState<number | null>(null);
    const [weightInput, setWeightInput] = useState('');
    const [loadingWeight, setLoadingWeight] = useState(false);

    useEffect(() => {
        loadWeight();
    }, []);

    const loadWeight = async () => {
        const latest = await UserStatsRepository.getLatestWeight();
        if (latest) {
            setCurrentWeight(latest.weight);
        }
    };

    const handleSaveWeight = async () => {
        if (!weightInput) return;
        setLoadingWeight(true);
        await UserStatsRepository.logWeight(parseFloat(weightInput));
        await loadWeight();
        setWeightInput('');
        setLoadingWeight(false);
        Alert.alert("Success", "Body weight logged successfully.");
    };

    const unitLabel = unitSystem === 'metric' ? 'kg' : 'lbs';

    return (
        <ScreenContainer>
            <Typography variant="heading" color="primary" className="mb-8">Settings</Typography>

            {/* Unit System */}
            <Card className="mb-6">
                <Row className="justify-between">
                    <Typography variant="subheading">Unit System</Typography>
                    <Row className="gap-4">
                        <Typography variant="caption">{unitSystem === 'metric' ? 'Metric (kg)' : 'Imperial (lbs)'}</Typography>
                        <Switch
                            value={unitSystem === 'imperial'}
                            onValueChange={toggleUnitSystem}
                            trackColor={{ false: '#767577', true: '#10deae' }}
                            thumbColor={unitSystem === 'imperial' ? '#fff' : '#f4f3f4'}
                        />
                    </Row>
                </Row>
            </Card>

            {/* Default Timer */}
            <Card className="mb-6">
                <Typography variant="subheading" className="mb-4">Default Rest Timer</Typography>

                <Row className="justify-between">
                    <Typography variant="mono" className="text-4xl">{defaultRestSeconds}s</Typography>
                    <Row className="gap-2">
                        <Button
                            label="-10"
                            onPress={() => setDefaultRestSeconds(Math.max(0, defaultRestSeconds - 10))}
                            variant="secondary"
                            size="sm"
                        />
                        <Button
                            label="+10"
                            onPress={() => setDefaultRestSeconds(defaultRestSeconds + 10)}
                            variant="secondary"
                            size="sm"
                        />
                    </Row>
                </Row>
            </Card>

            {/* Body Stats */}
            <Card className="mb-6">
                <Typography variant="subheading" className="mb-4">Body Stats</Typography>
                <Row className="justify-between items-center mb-4">
                    <Typography variant="body">Current Weight</Typography>
                    <Typography variant="display" className="text-2xl">
                        {currentWeight ? `${currentWeight} ${unitLabel}` : '-'}
                    </Typography>
                </Row>
                <Row className="gap-2">
                    <NumberInput
                        value={weightInput}
                        onChangeText={setWeightInput}
                        placeholder={`Enter weight (${unitLabel})`}
                        className="flex-1"
                    />
                    <Button
                        label={loadingWeight ? "Saving..." : "Log"}
                        onPress={handleSaveWeight}
                        variant="primary"
                        size="sm"
                        disabled={!weightInput || loadingWeight}
                    />
                </Row>
            </Card>

            {/* Theme Preference */}
            <Card className="mb-6">
                <Typography variant="subheading" className="mb-4">Appearance</Typography>
                <Row className="justify-between bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                    {(['light', 'dark', 'system'] as const).map((t) => (
                        <TouchableOpacity
                            key={t}
                            onPress={() => setTheme(t)}
                            className={cn(
                                "flex-1 py-2 items-center rounded-md",
                                theme === t ? "bg-white dark:bg-gray-700 shadow-sm" : ""
                            )}
                        >
                            <Typography
                                variant="caption"
                                className={cn(
                                    "capitalize font-semibold",
                                    theme === t ? "text-primary" : "text-gray-500"
                                )}
                            >
                                {t}
                            </Typography>
                        </TouchableOpacity>
                    ))}
                </Row>
            </Card>
        </ScreenContainer>
    );
}
