import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { Calendar, CheckCircle } from 'lucide-react-native';

export default function History() {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchHistory = async () => {
        try {
            // Reusing the allocations endpoint but filtering. 
            // Ideally should have a dedicated history endpoint or use query params.
            // For now, listing all allocations for the employee.
            const response = await api.get('/allocations');
            const completedJobs = response.data.filter((job: any) => job.status === 'completed');
            setHistory(completedJobs);
        } catch (error) {
            console.log('Error fetching history', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.jobTitle}>{item.job?.title}</Text>
                <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
            </View>

            <View style={styles.statsRow}>
                <View style={styles.stat}>
                    <Text style={styles.statLabel}>Units</Text>
                    <Text style={styles.statValue}>{item.unitsCompleted}</Text>
                </View>
                <View style={[styles.stat, styles.wageStat]}>
                    <Text style={[styles.statLabel, styles.wageLabel]}>Earned</Text>
                    <Text style={[styles.statValue, styles.wageValue]}>₹{item.calculatedWage}</Text>
                </View>
            </View>

            <View style={styles.footer}>
                <CheckCircle size={14} color={Colors.primary[400]} />
                <Text style={styles.completedSubtext}>
                    Completed on {new Date(item.completedAt).toLocaleTimeString()}
                </Text>
                <View style={[
                    styles.payBadge,
                    item.paymentStatus === 'paid' ? styles.payBadgePaid : styles.payBadgePending
                ]}>
                    <Text style={[
                        styles.payBadgeText,
                        item.paymentStatus === 'paid' ? styles.payTextPaid : styles.payTextPending
                    ]}>
                        {item.paymentStatus === 'paid' ? '✓ Paid' : 'Pending'}
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.headerTitle}>Job History</Text>

            {loading ? (
                <ActivityIndicator color={Colors.primary[500]} style={{ marginTop: 40 }} />
            ) : (
                <FlatList
                    data={history}
                    renderItem={renderItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchHistory} tintColor={Colors.primary[500]} />}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Calendar size={48} color={Colors.slate[700]} />
                            <Text style={styles.emptyText}>No completed jobs yet.</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.slate[900],
        padding: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 20,
    },
    list: {
        paddingBottom: 20,
    },
    card: {
        backgroundColor: Colors.card.background,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.slate[800],
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    jobTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
    },
    date: {
        fontSize: 12,
        color: Colors.slate[400],
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
    },
    stat: {
        flex: 1,
        backgroundColor: Colors.slate[900],
        padding: 10,
        borderRadius: 8,
    },
    wageStat: {
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(34, 197, 94, 0.2)',
    },
    statLabel: {
        fontSize: 12,
        color: Colors.slate[500],
        marginBottom: 4,
    },
    wageLabel: {
        color: Colors.primary[300],
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
    },
    wageValue: {
        color: Colors.primary[400],
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderTopWidth: 1,
        borderTopColor: Colors.slate[800],
        paddingTop: 8,
    },
    completedSubtext: {
        fontSize: 12,
        color: Colors.slate[500],
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
        gap: 12,
    },
    emptyText: {
        color: Colors.slate[500],
        fontSize: 16,
    },
    payBadge: {
        marginLeft: 'auto',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        borderWidth: 1,
    },
    payBadgePaid: {
        borderColor: 'rgba(34, 197, 94, 0.4)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
    },
    payBadgePending: {
        borderColor: 'rgba(234, 179, 8, 0.4)',
        backgroundColor: 'rgba(234, 179, 8, 0.1)',
    },
    payBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    payTextPaid: {
        color: '#22c55e',
    },
    payTextPending: {
        color: '#eab308',
    },
});
