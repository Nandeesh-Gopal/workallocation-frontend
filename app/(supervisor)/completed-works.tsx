import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    Alert,
    RefreshControl,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { ClipboardList, User, Briefcase, Calendar, Banknote } from 'lucide-react-native';

interface Job {
    _id: string;
    title: string;
}

interface Employee {
    _id: string;
    name: string;
    employeeId: string;
}

interface Allocation {
    _id: string;
    job: Job;
    employee: Employee;
    unitsCompleted: number;
    calculatedWage: number;
    completedAt: string;
}

export default function CompletedWorks() {
    const [allocations, setAllocations] = useState<Allocation[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchCompletedWorks = async () => {
        try {
            const response = await api.get('/allocations/completed');
            setAllocations(response.data);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to fetch completed works');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchCompletedWorks();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchCompletedWorks();
    };

    const renderItem = ({ item }: { item: Allocation }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                    <Briefcase color={Colors.primary[400]} size={20} />
                </View>
                <View style={styles.headerInfo}>
                    <Text style={styles.jobTitle}>{item.job?.title || 'Unknown Job'}</Text>
                    <View style={styles.row}>
                        <User color={Colors.slate[400]} size={14} />
                        <Text style={styles.employeeName}>{item.employee?.name || 'Unknown Employee'}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Units</Text>
                    <Text style={styles.detailValue}>{item.unitsCompleted}</Text>
                </View>
                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Wage</Text>
                    <Text style={[styles.detailValue, { color: '#22c55e' }]}>
                        ₹{item.calculatedWage.toFixed(2)}
                    </Text>
                </View>
                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Completed On</Text>
                    <Text style={styles.detailValue}>
                        {new Date(item.completedAt).toLocaleDateString()}
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <ClipboardList color="white" size={24} />
                    <Text style={styles.title}>Mini Statement</Text>
                </View>
                <Text style={styles.subtitle}>All completed work allocations</Text>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={Colors.primary[500]} />
                </View>
            ) : (
                <FlatList
                    data={allocations}
                    renderItem={renderItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={Colors.primary[500]}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No completed works found.</Text>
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
    },
    header: {
        padding: 20,
        backgroundColor: Colors.slate[900],
        borderBottomWidth: 1,
        borderBottomColor: Colors.slate[800],
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 4,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
    },
    subtitle: {
        color: Colors.slate[400],
        fontSize: 14,
    },
    list: {
        padding: 16,
    },
    card: {
        backgroundColor: Colors.slate[800],
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    headerInfo: {
        flex: 1,
    },
    jobTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 2,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    employeeName: {
        fontSize: 14,
        color: Colors.slate[400],
    },
    detailsGrid: {
        flexDirection: 'row',
        backgroundColor: Colors.slate[900],
        padding: 12,
        borderRadius: 12,
        gap: 12,
    },
    detailItem: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 11,
        color: Colors.slate[500],
        textTransform: 'uppercase',
        marginBottom: 4,
        fontWeight: '600',
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '700',
        color: 'white',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        paddingVertical: 50,
        alignItems: 'center',
    },
    emptyText: {
        color: Colors.slate[500],
        fontSize: 16,
    },
});
