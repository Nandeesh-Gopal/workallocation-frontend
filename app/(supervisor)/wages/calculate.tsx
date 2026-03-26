import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Colors } from '../../../constants/Colors';
import { getWageRules, calculateWages, getUnpaidWages } from '../../../services/api';
import { router } from 'expo-router';

export default function CalculateWages() {
    const [rules, setRules] = useState([]);
    const [selectedRule, setSelectedRule] = useState<any>(null);
    const [email, setEmail] = useState('');
    const [units, setUnits] = useState('0');
    const [hours, setHours] = useState('0');
    const [allocationIds, setAllocationIds] = useState<string[]>([]);
    const [fetchingUnpaid, setFetchingUnpaid] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        getWageRules().then(setRules).catch(console.error);
    }, []);

    useEffect(() => {
        if (email && selectedRule) {
            fetchUnpaidData();
        }
    }, [email, selectedRule]);

    const fetchUnpaidData = async () => {
        setFetchingUnpaid(true);
        try {
            const data = await getUnpaidWages(email);
            if (data) {
                setUnits(data.totalUnits.toString());
                setHours(data.totalHours.toString());
                setAllocationIds(data.allocationIds || []);
            }
        } catch (error) {
            console.error('Error fetching unpaid data:', error);
        } finally {
            setFetchingUnpaid(false);
        }
    };

    const handleCalculate = async () => {
        if (!selectedRule || !email) {
            Alert.alert('Error', 'Please select rule and enter employee email or ID');
            return;
        }

        setLoading(true);
        const payload: any = {
            ruleId: selectedRule._id,
            periodStart: new Date().toISOString(),
            periodEnd: new Date().toISOString(),
            allocationIds
        };

        // Use email if provided
        if (email.includes('@')) {
            payload.email = email;
        } else {
            payload.employeeId = email; // Fallback to ID if it doesn't look like email
        }

        try {
            await calculateWages(payload);
            Alert.alert('Success', 'Wages calculated and recorded!');
            router.back();
        } catch {
            Alert.alert('Error', 'Calculation failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>Calculate Wages</Text>

            <Text style={styles.label}>Select Rule</Text>
            <ScrollView horizontal style={styles.ruleList} showsHorizontalScrollIndicator={false}>
                {rules.map((r: any) => (
                    <TouchableOpacity
                        key={r._id}
                        style={[styles.ruleCard, selectedRule?._id === r._id && styles.ruleCardActive]}
                        onPress={() => setSelectedRule(r)}
                    >
                        <Text style={styles.ruleRole}>{r.role}</Text>
                        <Text style={styles.ruleRate}>₹{r.baseRate}/{r.type}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <Text style={styles.label}>Employee Email</Text>
            <TextInput
                style={styles.input}
                placeholder="employee@example.com"
                placeholderTextColor={Colors.slate[500]}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />

            {fetchingUnpaid ? (
                <ActivityIndicator size="small" color={Colors.primary[500]} style={{ marginTop: 20 }} />
            ) : (selectedRule && email) && (
                <View style={styles.summaryContainer}>
                    <Text style={styles.summaryTitle}>Work Summary for Payment</Text>
                    {selectedRule.type === 'unit' && (
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Total Units Completed:</Text>
                            <Text style={styles.summaryValue}>{units}</Text>
                        </View>
                    )}
                    {selectedRule.type === 'hourly' && (
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Total Hours Completed:</Text>
                            <Text style={styles.summaryValue}>{hours}</Text>
                        </View>
                    )}
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Base Rate:</Text>
                        <Text style={styles.summaryValue}>₹{selectedRule.baseRate}/{selectedRule.type}</Text>
                    </View>
                    <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Estimated Wage:</Text>
                        <Text style={styles.totalValue}>₹{parseFloat(units || '0') * selectedRule.baseRate}</Text>
                    </View>
                </View>
            )}

            <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleCalculate}
                disabled={loading}
            >
                {loading ? <ActivityIndicator color="white" /> : <Text style={styles.submitText}>Process Calculation</Text>}
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.slate[900],
        padding: 20,
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 24,
    },
    label: {
        color: Colors.slate[300],
        marginBottom: 8,
        marginTop: 16,
    },
    ruleList: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    ruleCard: {
        backgroundColor: Colors.slate[800],
        padding: 16,
        borderRadius: 12,
        marginRight: 12,
        borderWidth: 1,
        borderColor: Colors.slate[700],
        minWidth: 120,
    },
    ruleCardActive: {
        borderColor: Colors.primary[500],
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
    },
    ruleRole: {
        color: Colors.slate[400],
        marginBottom: 4,
    },
    ruleRate: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    input: {
        backgroundColor: Colors.slate[800],
        padding: 16,
        borderRadius: 12,
        color: 'white',
        borderWidth: 1,
        borderColor: Colors.slate[600],
    },
    submitBtn: {
        marginTop: 40,
        backgroundColor: Colors.primary[600],
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 40,
    },
    submitText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    summaryContainer: {
        backgroundColor: Colors.slate[800],
        padding: 20,
        borderRadius: 16,
        marginTop: 24,
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    summaryTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    summaryLabel: {
        color: Colors.slate[400],
    },
    summaryValue: {
        color: 'white',
        fontWeight: '600',
    },
    totalRow: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: Colors.slate[700],
    },
    totalLabel: {
        color: Colors.primary[400],
        fontWeight: 'bold',
        fontSize: 16,
    },
    totalValue: {
        color: Colors.primary[400],
        fontWeight: 'bold',
        fontSize: 18,
    }
});
