import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { Colors } from '../../../constants/Colors';
import { getAllWageRecords } from '../../../services/api';
import { Banknote } from 'lucide-react-native';

export default function WageRecords() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchRecords = async () => {
        try {
            const data = await getAllWageRecords();
            setRecords(data);
        } catch (error) {
            console.error('Error fetching records:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchRecords();
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.recordCard}>
            <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                    <Banknote color={Colors.primary[500]} size={20} />
                </View>
                <View style={styles.headerInfo}>
                    <Text style={styles.employeeName}>{item.employeeId?.name || 'Unknown User'}</Text>
                    <Text style={styles.employeeId}>{item.employeeId?.employeeId || 'No ID'}</Text>
                </View>
                <Text style={styles.amount}>₹{item.calculatedAmount}</Text>
            </View>

            <View style={styles.cardDetails}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Period:</Text>
                    <Text style={styles.detailValue}>
                        {new Date(item.periodStart).toLocaleDateString()}
                    </Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Type:</Text>
                    <Text style={styles.detailValue}>{item.ruleId?.role} ({item.ruleId?.type})</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Units/Hours:</Text>
                    <Text style={styles.detailValue}>
                        {item.totalUnits > 0 ? `${item.totalUnits} Units` : `${item.totalHours} Hours`}
                    </Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Paid On:</Text>
                    <Text style={styles.detailValue}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
            </View>
        </View>
    );

    if (loading && !refreshing) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={Colors.primary[500]} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Wage Payment Records</Text>
            <FlatList
                data={records}
                renderItem={renderItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary[500]} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No payment records found.</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.slate[900],
        padding: 20,
    },
    centered: {
        flex: 1,
        backgroundColor: Colors.slate[900],
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 20,
    },
    list: {
        paddingBottom: 40,
    },
    recordCard: {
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
        borderRadius: 10,
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    headerInfo: {
        flex: 1,
    },
    employeeName: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    employeeId: {
        color: Colors.slate[400],
        fontSize: 12,
    },
    amount: {
        color: Colors.primary[400],
        fontSize: 18,
        fontWeight: 'bold',
    },
    cardDetails: {
        borderTopWidth: 1,
        borderTopColor: Colors.slate[700],
        paddingTop: 12,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    detailLabel: {
        color: Colors.slate[500],
        fontSize: 13,
    },
    detailValue: {
        color: 'white',
        fontSize: 13,
        fontWeight: '500',
    },
    emptyContainer: {
        marginTop: 60,
        alignItems: 'center',
    },
    emptyText: {
        color: Colors.slate[500],
        fontSize: 16,
    }
});
