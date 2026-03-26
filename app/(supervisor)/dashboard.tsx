import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { getAllWageRecords } from '../../services/api';
import { LinearGradient } from 'expo-linear-gradient';
import { Users, Briefcase, CheckCircle, Clock, Banknote, ArrowRightLeft } from 'lucide-react-native';

interface StatCardProps {
    title: string;
    value: number | string;
    icon: React.ComponentType<{ color?: string; size?: number }>;
    gradient?: string[];
}

const StatCard = ({ title, value, icon: Icon, gradient }: StatCardProps) => {
    const defaultGradient: readonly [string, string] = [Colors.slate[700], Colors.slate[800]] as const;
    const validGradient: readonly [string, string, ...string[]] = (gradient && gradient.length >= 2)
        ? (gradient as unknown as readonly [string, string, ...string[]])
        : defaultGradient;

    return (
        <LinearGradient
            colors={validGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
        >
            <View style={styles.cardHeader}>
                <View style={[styles.iconContainer, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                    <Icon color="white" size={24} />
                </View>
                <Text style={styles.cardValue}>{value}</Text>
            </View>
            <Text style={styles.cardTitle}>{title}</Text>
        </LinearGradient>
    );
};

export default function SupervisorDashboard() {
    const [stats, setStats] = useState({
        totalEmployees: 0,
        activeJobs: 0,
        completedToday: 0,
        pendingAllocations: 0,
        totalWagesPaid: 0
    });
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [txLoading, setTxLoading] = useState(true);

    const fetchStats = async () => {
        try {
            const response = await api.get('/allocations/stats/overview');
            setStats(response.data);
        } catch {
            setStats({
                totalEmployees: 0,
                activeJobs: 0,
                completedToday: 0,
                pendingAllocations: 0,
                totalWagesPaid: 0
            });
        } finally {
            setLoading(false);
        }
    };

    const fetchTransactions = async () => {
        try {
            const data = await getAllWageRecords();
            setTransactions(data);
        } catch {
            console.log('Error fetching wage records');
        } finally {
            setTxLoading(false);
        }
    };

    const onRefresh = () => {
        setLoading(true);
        setTxLoading(true);
        fetchStats();
        fetchTransactions();
    };

    useEffect(() => {
        fetchStats();
        fetchTransactions();
    }, []);

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} tintColor={Colors.primary[500]} />}
        >
            <View style={styles.header}>
                <Text style={styles.greeting}>Welcome back,</Text>
                <Text style={styles.username}>Supervisor</Text>
            </View>

            {/* Stat Cards Grid */}
            <View style={styles.grid}>
                <StatCard
                    title="Total Employees"
                    value={stats.totalEmployees}
                    icon={Users}
                    gradient={[Colors.primary[500], Colors.primary[700]]}
                />
                <StatCard
                    title="Active Jobs"
                    value={stats.activeJobs}
                    icon={Briefcase}
                    gradient={[Colors.slate[600], Colors.slate[800]]}
                />
                <StatCard
                    title="Completed Today"
                    value={stats.completedToday}
                    icon={CheckCircle}
                    gradient={['#3b82f6', '#1d4ed8']}
                />
                <StatCard
                    title="Pending"
                    value={stats.pendingAllocations}
                    icon={Clock}
                    gradient={[Colors.red[500], Colors.red[700]]}
                />
                <StatCard
                    title="Total Wages Paid"
                    value={`₹${(stats.totalWagesPaid || 0).toFixed(2)}`}
                    icon={Banknote}
                    gradient={['#10b981', '#059669']}
                />
            </View>

            {/* Transaction History Section */}
            <View style={styles.txHeader}>
                <ArrowRightLeft color={Colors.primary[400]} size={18} />
                <Text style={styles.sectionTitle}>Transaction History</Text>
            </View>

            {txLoading ? (
                <ActivityIndicator color={Colors.primary[500]} style={{ marginTop: 20 }} />
            ) : transactions.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No wage transactions yet.</Text>
                    <Text style={styles.emptySubText}>Transactions will appear here when employees complete work.</Text>
                </View>
            ) : (
                <View style={styles.txList}>
                    {transactions.map((item: any) => (
                        <View key={item._id} style={styles.txCard}>
                            {/* Left: employee info */}
                            <View style={styles.txLeft}>
                                <View style={styles.txAvatar}>
                                    <Text style={styles.txAvatarText}>
                                        {(item.employeeId?.name || 'U').charAt(0).toUpperCase()}
                                    </Text>
                                </View>
                                <View style={styles.txInfo}>
                                    <Text style={styles.txName}>{item.employeeId?.name || 'Unknown'}</Text>
                                    <Text style={styles.txDate}>
                                        {new Date(item.createdAt).toLocaleDateString('en-IN', {
                                            day: '2-digit', month: 'short', year: 'numeric',
                                            hour: '2-digit', minute: '2-digit'
                                        })}
                                    </Text>
                                    {item.totalUnits > 0 && (
                                        <Text style={styles.txUnits}>{item.totalUnits} units completed</Text>
                                    )}
                                </View>
                            </View>

                            {/* Right: amount + status */}
                            <View style={styles.txRight}>
                                <Text style={styles.txAmount}>₹{item.calculatedAmount?.toFixed(2)}</Text>
                                <View style={[
                                    styles.txBadge,
                                    item.status === 'paid' ? styles.txBadgePaid : styles.txBadgePending
                                ]}>
                                    <Text style={[
                                        styles.txBadgeText,
                                        item.status === 'paid' ? styles.txBadgeTextPaid : styles.txBadgeTextPending
                                    ]}>
                                        {item.status === 'paid' ? '✓ Paid' : item.status}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    ))}
                </View>
            )}

            <View style={{ height: 40 }} />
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
        marginBottom: 24,
    },
    greeting: {
        color: Colors.slate[400],
        fontSize: 16,
    },
    username: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 8,
    },
    card: {
        width: '47%',
        padding: 16,
        borderRadius: 20,
        minHeight: 140,
        justifyContent: 'space-between',
    },
    cardHeader: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 12,
    },
    iconContainer: {
        padding: 8,
        borderRadius: 12,
    },
    cardValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        marginTop: 8,
    },
    cardTitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        fontWeight: '500',
    },
    // Transaction History
    txHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 32,
        marginBottom: 16,
    },
    sectionTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    txList: {
        gap: 12,
    },
    txCard: {
        backgroundColor: Colors.slate[800],
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    txLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    txAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
        borderWidth: 1,
        borderColor: 'rgba(34, 197, 94, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    txAvatarText: {
        color: Colors.primary[400],
        fontSize: 18,
        fontWeight: 'bold',
    },
    txInfo: {
        flex: 1,
    },
    txName: {
        color: 'white',
        fontWeight: '700',
        fontSize: 15,
        marginBottom: 2,
    },
    txDate: {
        color: Colors.slate[400],
        fontSize: 12,
        marginBottom: 2,
    },
    txUnits: {
        color: Colors.slate[500],
        fontSize: 11,
    },
    txRight: {
        alignItems: 'flex-end',
        gap: 6,
    },
    txAmount: {
        color: '#22c55e',
        fontWeight: 'bold',
        fontSize: 18,
    },
    txBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        borderWidth: 1,
    },
    txBadgePaid: {
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        borderColor: 'rgba(34, 197, 94, 0.3)',
    },
    txBadgePending: {
        backgroundColor: 'rgba(234, 179, 8, 0.1)',
        borderColor: 'rgba(234, 179, 8, 0.3)',
    },
    txBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    txBadgeTextPaid: {
        color: '#22c55e',
    },
    txBadgeTextPending: {
        color: '#eab308',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 32,
        gap: 8,
    },
    emptyText: {
        color: Colors.slate[400],
        fontSize: 15,
        fontWeight: '600',
    },
    emptySubText: {
        color: Colors.slate[600],
        fontSize: 13,
        textAlign: 'center',
    },
});
