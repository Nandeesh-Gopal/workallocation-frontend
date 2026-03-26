import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { Colors } from '../../constants/Colors';
import { getTransactions, deleteTransaction } from '../../services/api';
import { router, useFocusEffect } from 'expo-router';
import { Plus, ArrowUpCircle, ArrowDownCircle, Banknote, Trash2 } from 'lucide-react-native';

export default function FinanceDashboard() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState({ income: 0, expense: 0, savings: 0, balance: 0 });

    const calculateSummary = useCallback((data: any[]) => {
        let income = 0;
        let expense = 0;
        let savings = 0;

        data.forEach(t => {
            if (t.type === 'income') income += t.amount;
            if (t.type === 'expense') expense += t.amount;
            if (t.type === 'savings') savings += t.amount;
        });

        setSummary({
            income,
            expense,
            savings,
            balance: income - expense - savings
        });
    }, []);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getTransactions();
            setTransactions(data);
            calculateSummary(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [calculateSummary]);

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [fetchData])
    );

    const handleDelete = async (id: string) => {
        try {
            await deleteTransaction(id);
            fetchData();
        } catch (error) {
            console.error('Failed to delete', error);
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardIcon}>
                {item.type === 'income' && <ArrowUpCircle size={24} color={Colors.emerald[400]} />}
                {item.type === 'expense' && <ArrowDownCircle size={24} color={Colors.rose[400]} />}
                {item.type === 'savings' && <Banknote size={24} color={Colors.blue[400]} />}
            </View>
            <View style={styles.cardContent}>
                <Text style={styles.category}>{item.category}</Text>
                <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
            </View>
            <View style={styles.amountContainer}>
                <Text style={[styles.amount, { color: item.type === 'income' ? Colors.emerald[400] : item.type === 'expense' ? Colors.rose[400] : Colors.blue[400] }]}>
                    {item.type === 'income' ? '+' : '-'} ₹{item.amount}
                </Text>
                <TouchableOpacity onPress={() => handleDelete(item._id)}>
                    <Trash2 size={16} color={Colors.slate[500]} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Summary Cards */}
            <View style={styles.summaryContainer}>
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryLabel}>Balance</Text>
                    <Text style={styles.summaryValue}>₹{summary.balance}</Text>
                </View>
                <View style={styles.row}>
                    <View style={[styles.miniCard, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                        <Text style={styles.miniLabel}>Income</Text>
                        <Text style={[styles.miniValue, { color: Colors.emerald[400] }]}>₹{summary.income}</Text>
                    </View>
                    <View style={[styles.miniCard, { backgroundColor: 'rgba(244, 63, 94, 0.1)' }]}>
                        <Text style={styles.miniLabel}>Expense</Text>
                        <Text style={[styles.miniValue, { color: Colors.rose[400] }]}>₹{summary.expense}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.listHeader}>
                <Text style={styles.listTitle}>Recent Transactions</Text>
            </View>

            <FlatList
                data={transactions}
                renderItem={renderItem}
                keyExtractor={(item: any) => item._id}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} tintColor={Colors.primary[500]} />}
                ListEmptyComponent={<Text style={styles.emptyText}>No transactions found</Text>}
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/(finance)/add-transaction')}
            >
                <Plus color="white" size={32} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.slate[900],
    },
    summaryContainer: {
        padding: 20,
        gap: 12,
    },
    summaryCard: {
        backgroundColor: Colors.primary[900],
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.primary[700],
    },
    summaryLabel: {
        color: Colors.primary[200],
        fontSize: 14,
        marginBottom: 4,
    },
    summaryValue: {
        color: 'white',
        fontSize: 32,
        fontWeight: 'bold',
    },
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    miniCard: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    miniLabel: {
        color: Colors.slate[400],
        fontSize: 12,
        marginBottom: 4,
    },
    miniValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    listHeader: {
        paddingHorizontal: 20,
        marginBottom: 8,
    },
    listTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    list: {
        padding: 20,
        paddingTop: 0,
    },
    card: {
        backgroundColor: Colors.slate[800],
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    cardIcon: {
        marginRight: 16,
    },
    cardContent: {
        flex: 1,
    },
    category: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    date: {
        color: Colors.slate[500],
        fontSize: 12,
    },
    amountContainer: {
        alignItems: 'flex-end',
        gap: 8,
    },
    amount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        backgroundColor: Colors.primary[600],
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    emptyText: {
        color: Colors.slate[500],
        textAlign: 'center',
        marginTop: 40,
    }
});
