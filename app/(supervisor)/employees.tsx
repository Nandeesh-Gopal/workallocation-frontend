import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Modal,
    TextInput,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

interface Employee {
    _id: string;
    name: string;
    email: string;
    employeeId: string;
    contact: string;
    role: string;
}

export default function EmployeesScreen() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [contact, setContact] = useState('');
    const [employeeId, setEmployeeId] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/employees');
            setEmployees(response.data);
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch employees');
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleAddEmployee = async () => {
        if (!name || !email || !password || !employeeId) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/employees', {
                name,
                email,
                password,
                contact,
                employeeId,
            });
            Alert.alert('Success', 'Employee created successfully');
            setModalVisible(false);
            resetForm();
            fetchEmployees();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to create employee');
        } finally {
            setSubmitting(false);
        }
    };

    const resetForm = () => {
        setName('');
        setEmail('');
        setPassword('');
        setContact('');
        setEmployeeId('');
    };

    const renderEmployeeItem = ({ item }: { item: Employee }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={styles.avatarContainer}>
                    <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.cardContent}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.id}>ID: {item.employeeId}</Text>
                </View>
            </View>

            <View style={styles.detailsContainer}>
                <View style={styles.detailRow}>
                    <Ionicons name="mail-outline" size={16} color={Colors.slate[400]} />
                    <Text style={styles.detailText}>{item.email}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Ionicons name="call-outline" size={16} color={Colors.slate[400]} />
                    <Text style={styles.detailText}>{item.contact || 'No contact'}</Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>All Employees</Text>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setModalVisible(true)}
                >
                    <Ionicons name="add" size={24} color="white" />
                    <Text style={styles.addButtonText}>Add New</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={Colors.primary[500]} style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={employees}
                    renderItem={renderEmployeeItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContainer}
                    onRefresh={() => {
                        setRefreshing(true);
                        fetchEmployees();
                    }}
                    refreshing={refreshing}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No employees found. Add one to get started.</Text>
                    }
                />
            )}

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalContainer}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add New Employee</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.slate[400]} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.formContainer}>
                            <Text style={styles.label}>Full Name *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex. John Doe"
                                placeholderTextColor={Colors.slate[500]}
                                value={name}
                                onChangeText={setName}
                            />

                            <Text style={styles.label}>Employee ID *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex. EMP001"
                                placeholderTextColor={Colors.slate[500]}
                                value={employeeId}
                                onChangeText={setEmployeeId}
                            />

                            <Text style={styles.label}>Email Address *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="email@example.com"
                                placeholderTextColor={Colors.slate[500]}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />

                            <Text style={styles.label}>Password *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="********"
                                placeholderTextColor={Colors.slate[500]}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                            />

                            <Text style={styles.label}>Contact Number</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="+91 98765 43210"
                                placeholderTextColor={Colors.slate[500]}
                                value={contact}
                                onChangeText={setContact}
                                keyboardType="phone-pad"
                            />

                            <TouchableOpacity
                                style={styles.submitButton}
                                onPress={handleAddEmployee}
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.submitButtonText}>Create Employee</Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.slate[900],
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
        backgroundColor: Colors.slate[900],
        borderBottomWidth: 1,
        borderBottomColor: Colors.slate[800],
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary[600],
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    addButtonText: {
        color: 'white',
        fontWeight: '600',
        marginLeft: 4,
    },
    listContainer: {
        padding: 16,
    },
    card: {
        backgroundColor: Colors.slate[800],
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 1,
        borderColor: 'rgba(99, 102, 241, 0.4)',
    },
    avatarText: {
        color: '#818cf8',
        fontSize: 20,
        fontWeight: 'bold',
    },
    cardContent: {
        flex: 1,
    },
    name: {
        fontSize: 18,
        fontWeight: '600',
        color: 'white',
        marginBottom: 4,
    },
    id: {
        fontSize: 14,
        color: Colors.slate[400],
    },
    detailsContainer: {
        backgroundColor: Colors.slate[900],
        padding: 12,
        borderRadius: 8,
        gap: 8,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    detailText: {
        color: Colors.slate[400],
        fontSize: 14,
    },
    emptyText: {
        color: Colors.slate[400],
        textAlign: 'center',
        marginTop: 40,
        fontSize: 16,
    },
    // Modal Styles
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: Colors.slate[900],
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: '80%',
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
    },
    formContainer: {
        flex: 1,
    },
    label: {
        color: Colors.slate[300],
        marginBottom: 8,
        fontSize: 14,
        fontWeight: '500',
    },
    input: {
        backgroundColor: Colors.slate[800],
        borderWidth: 1,
        borderColor: Colors.slate[700],
        borderRadius: 8,
        padding: 12,
        marginBottom: 16,
        color: 'white',
        fontSize: 16,
    },
    submitButton: {
        backgroundColor: Colors.primary[600],
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 40,
    },
    submitButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
