import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView } from 'react-native';
import { ScreenContainer, Card } from '../components/atoms/Layout';
import { Typography } from '../components/atoms/Typography';
import { LineChart } from 'react-native-chart-kit';
import { AnalyticsRepository } from '../db/analyticsRepository';
import { EmptyState } from '../components/molecules/EmptyState';

export default function AnalyticsScreen() {
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        async function load() {
            const d = await AnalyticsRepository.getWeeklyVolume();
            setData(d);
        }
        load();
    }, []);

    if (!data || !data.labels || data.labels.length === 0) return (
        <ScreenContainer className="items-center justify-center">
            <EmptyState
                title="No Data Yet"
                description="Complete a workout to see your analytics."
                icon="stats-chart-outline"
            />
        </ScreenContainer>
    );

    return (
        <ScreenContainer>
            <Typography variant="heading" color="primary" className="mb-4">Analytics</Typography>

            <Card className="mb-8">
                <Typography variant="subheading" className="mb-4">Weekly Volume (kg)</Typography>
                <LineChart
                    data={data}
                    width={Dimensions.get("window").width - 64} // screen width - padding (assume 32px total screen padding, + 32px card padding) -> roughly 64
                    height={220}
                    yAxisLabel=""
                    yAxisSuffix="k"
                    chartConfig={{
                        backgroundColor: "transparent",
                        backgroundGradientFrom: "#1E1E1E", // Card bg
                        backgroundGradientTo: "#1E1E1E",
                        decimalPlaces: 0,
                        color: (opacity = 1) => `rgba(16, 222, 174, ${opacity})`, // Consistency Teal
                        labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                        style: {
                            borderRadius: 16
                        },
                        propsForDots: {
                            r: "6",
                            strokeWidth: "2",
                            stroke: "#10deae"
                        }
                    }}
                    bezier
                    style={{
                        borderRadius: 16,
                        marginVertical: 8,
                    }}
                />
            </Card>
        </ScreenContainer>
    );
}
