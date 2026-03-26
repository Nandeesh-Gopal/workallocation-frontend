import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { Colors } from '../../../constants/Colors';
import { getWageRules, createWageRule } from '../../../services/api';
import { Plus } from 'lucide-react-native';

export default function WageRules() {
    const [rules, setRules] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);

    // New Rule Form
    const [role] = useState('employee');
    const [baseRate, setBaseRate] = useState('');
    const [type, setType] = useState('unit');
    const [description, setDescription] = useState('');

    const fetchRules = async () => {
        try {
            const data = await getWageRules();
            setRules(data);
        } catch (error) {
            console.log('Error fetching rules', error);
        }
    };

    useEffect(() => {
        fetchRules();
    }, []);

    const handleCreate = async () => {
        try {
            await createWageRule({
                role,
                baseRate: parseFloat(baseRate),
                type,
                description
            });
            setModalVisible(false);
            fetchRules();
            Alert.alert('Success', 'Rule created successfully');
        } catch {
            Alert.alert('Error', 'Failed to create rule');
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.role}>{item.role.toUpperCase()}</Text>
                <Text style={styles.rate}>₹{item.baseRate} / {item.type}</Text>
            </View>
            <Text style={styles.desc}>{item.description}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={rules}
                renderItem={renderItem}
                keyExtractor={(item: any) => item._id}
                contentContainerStyle={styles.list}
            />

            <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
                <Plus color="white" size={32} />
            </TouchableOpacity>

            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add Wage Rule</Text>

                        <Text style={styles.label}>Rate Type</Text>
                        <View style={styles.typeRow}>
                            {['hourly', 'unit', 'daily'].map(t => (
                                <TouchableOpacity
                                    key={t}
                                    style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                                    onPress={() => setType(t)}
                                >
                                    <Text style={[styles.typeText, type === t && styles.typeTextActive]}>{t}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput
                            style={styles.input}
                            placeholder="Base Rate (₹)"
                            placeholderTextColor={Colors.slate[500]}
                            keyboardType="numeric"
                            value={baseRate}
                            onChangeText={setBaseRate}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Description"
                            placeholderTextColor={Colors.slate[500]}
                            value={description}
                            onChangeText={setDescription}
                        />

                        <TouchableOpacity style={styles.submitBtn} onPress={handleCreate}>
                            <Text style={styles.submitText}>Save Rule</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.slate[900],
    },
    list: {
        padding: 20,
    },
    card: {
        backgroundColor: Colors.slate[800],
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    role: {
        color: Colors.blue[400], // Using blue since we added it
        fontWeight: 'bold',
    },
    rate: {
        color: Colors.emerald[400], // Using emerald
        fontWeight: 'bold',
        fontSize: 16,
    },
    desc: {
        color: Colors.slate[400],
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
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: Colors.slate[800],
        padding: 24,
        borderRadius: 20,
    },
    modalTitle: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    label: {
        color: Colors.slate[400],
        marginBottom: 8,
    },
    typeRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    typeBtn: {
        flex: 1,
        padding: 10,
        borderRadius: 8,
        backgroundColor: Colors.slate[700],
        alignItems: 'center',
    },
    typeBtnActive: {
        backgroundColor: Colors.primary[600],
    },
    typeText: {
        color: Colors.slate[400],
    },
    typeTextActive: {
        color: 'white',
        fontWeight: 'bold',
    },
    input: {
        backgroundColor: Colors.slate[900],
        padding: 16,
        borderRadius: 12,
        color: 'white',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    submitBtn: {
        backgroundColor: Colors.primary[600],
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    submitText: {
        color: 'white',
        fontWeight: 'bold',
    },
    cancelBtn: {
        padding: 16,
        alignItems: 'center',
    },
    cancelText: {
        color: Colors.slate[400],
    }
});
