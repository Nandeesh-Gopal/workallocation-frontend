import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/Colors';
import { createTransaction } from '../../services/api';
import { router } from 'expo-router';

export default function AddTransaction() {
    const [type, setType] = useState('expense');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!amount || !category) {
            Alert.alert('Error', 'Please fill amount and category');
            return;
        }

        setLoading(true);
        try {
            await createTransaction({
                type,
                amount: parseFloat(amount),
                category,
                description
            });
            router.back();
        } catch {
            Alert.alert('Error', 'Failed to save transaction');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.typeSelector}>
                {['income', 'expense', 'savings'].map((t) => (
                    <TouchableOpacity
                        key={t}
                        style={[styles.typeButton, type === t && styles.typeButtonActive, type === t && { backgroundColor: t === 'income' ? Colors.emerald[600] : t === 'expense' ? Colors.rose[600] : Colors.blue[600] }]}
                        onPress={() => setType(t)}
                    >
                        <Text style={[styles.typeText, type === t && styles.typeTextActive]}>
                            {t.charAt(0).toUpperCase() + t.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.form}>
                <Text style={styles.label}>Amount (₹)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    placeholderTextColor={Colors.slate[500]}
                    keyboardType="numeric"
                    value={amount}
                    onChangeText={setAmount}
                    autoFocus
                />

                <Text style={styles.label}>Category</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g., Food, Salary, Rent"
                    placeholderTextColor={Colors.slate[500]}
                    value={category}
                    onChangeText={setCategory}
                />

                <Text style={styles.label}>Description (Optional)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Additional notes..."
                    placeholderTextColor={Colors.slate[500]}
                    value={description}
                    onChangeText={setDescription}
                />

                <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="white" /> : <Text style={styles.submitText}>Save Transaction</Text>}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.slate[900],
        padding: 20,
    },
    typeSelector: {
        flexDirection: 'row',
        backgroundColor: Colors.slate[800],
        padding: 4,
        borderRadius: 12,
        marginBottom: 24,
    },
    typeButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 8,
    },
    typeButtonActive: {
        // Background color is handled inline
    },
    typeText: {
        color: Colors.slate[400],
        fontWeight: '600',
    },
    typeTextActive: {
        color: 'white',
        fontWeight: 'bold',
    },
    form: {
        gap: 16,
    },
    label: {
        color: Colors.slate[300],
        fontSize: 14,
        marginBottom: -8,
    },
    input: {
        backgroundColor: Colors.slate[800],
        borderWidth: 1,
        borderColor: Colors.slate[700],
        borderRadius: 12,
        padding: 16,
        color: 'white',
        fontSize: 16,
    },
    submitButton: {
        backgroundColor: Colors.primary[600],
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 16,
    },
    submitText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    }
});
