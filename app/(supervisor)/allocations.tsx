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
    ScrollView,
    Platform,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

interface Job {
    _id: string;
    title: string;
    wagePerUnit: number;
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
    targetUnits: number;
    status: string;
    date: string;
}

export default function Allocations() {
    const [allocations, setAllocations] = useState<Allocation[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    // Form Data
    const [jobs, setJobs] = useState<Job[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [formLoading, setFormLoading] = useState(true);
    const [formError, setFormError] = useState('');

    const [selectedJob, setSelectedJob] = useState<string>('');
    const [selectedEmployee, setSelectedEmployee] = useState<string>('');
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchAllocations();
        fetchFormData();
    }, []);

    const fetchAllocations = async () => {
        try {
            const response = await api.get('/allocations');
            setAllocations(response.data);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to fetch allocations');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchFormData = async () => {
        setFormLoading(true);
        setFormError('');
        try {
            const [jobsRes, employeesRes] = await Promise.all([
                api.get('/jobs'),
                api.get('/employees')
            ]);
            console.log('Jobs fetched:', jobsRes.data?.length, 'Employees fetched:', employeesRes.data?.length);
            setJobs(Array.isArray(jobsRes.data) ? jobsRes.data : []);
            setEmployees(Array.isArray(employeesRes.data) ? employeesRes.data : []);
        } catch (error: any) {
            console.error('Error fetching form data:', error?.message);
            console.error('Response status:', error?.response?.status);
            console.error('Response data:', JSON.stringify(error?.response?.data));
            const msg = error?.response?.status === 401
                ? 'Not authenticated. Please login again.'
                : error?.message || 'Failed to load jobs and employees';
            setFormError(msg);
        } finally {
            setFormLoading(false);
        }
    };

    const handleAllocate = async () => {
        if (!selectedJob || !selectedEmployee) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/allocations', {
                jobId: selectedJob,
                employeeId: selectedEmployee,
                notes,
                date: new Date()
            });
            Alert.alert('Success', 'Work allocated successfully');
            setModalVisible(false);
            resetForm();
            fetchAllocations();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to allocate work');
        } finally {
            setSubmitting(false);
        }
    };

    const resetForm = () => {
        setSelectedJob('');
        setSelectedEmployee('');
        setNotes('');
    };

    const renderAllocationCard = ({ item }: { item: Allocation }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={styles.jobIcon}>
                    <Ionicons name="briefcase" size={20} color={Colors.primary[400]} />
                </View>
                <View style={styles.headerContent}>
                    <Text style={styles.jobTitle}>{item.job?.title || 'Unknown Job'}</Text>
                    <Text style={styles.employeeName}>assigned to {item.employee?.name || 'Unknown'}</Text>
                </View>
                <View style={[styles.statusBadge, {
                    backgroundColor: item.status === 'completed' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(251, 191, 36, 0.2)'
                }]}>
                    <Text style={[styles.statusText, {
                        color: item.status === 'completed' ? Colors.primary[400] : '#fbbf24'
                    }]}>
                        {item.status}
                    </Text>
                </View>
            </View>

            <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Target</Text>
                    <Text style={styles.detailValue}>{item.targetUnits} Units</Text>
                </View>
                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Date</Text>
                    <Text style={styles.detailValue}>
                        {new Date(item.date).toLocaleDateString()}
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Allocations</Text>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setModalVisible(true)}
                >
                    <Ionicons name="add" size={24} color="white" />
                    <Text style={styles.addButtonText}>New</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={Colors.primary[500]} style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={allocations}
                    renderItem={renderAllocationCard}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContainer}
                    onRefresh={() => {
                        setRefreshing(true);
                        fetchAllocations();
                    }}
                    refreshing={refreshing}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No active work allocations.</Text>
                    }
                />
            )}

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Allocate Work</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.slate[400]} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView>
                            <Text style={styles.label}>Select Job *</Text>
                            {formError ? (
                                <TouchableOpacity onPress={fetchFormData} style={styles.errorContainer}>
                                    <Ionicons name="alert-circle" size={16} color="#f87171" />
                                    <Text style={styles.errorText}>{formError}</Text>
                                    <Text style={styles.retryText}>Tap to retry</Text>
                                </TouchableOpacity>
                            ) : formLoading ? (
                                <ActivityIndicator size="small" color={Colors.primary[500]} style={{ marginVertical: 8 }} />
                            ) : jobs.length === 0 ? (
                                <Text style={styles.emptyChipText}>No jobs found. Create a job first.</Text>
                            ) : (
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
                                    {jobs.map((job) => (
                                        <TouchableOpacity
                                            key={job._id}
                                            style={[
                                                styles.chip,
                                                selectedJob === job._id && styles.chipSelected
                                            ]}
                                            onPress={() => setSelectedJob(job._id)}
                                        >
                                            <Text style={[
                                                styles.chipText,
                                                selectedJob === job._id && styles.chipTextSelected
                                            ]}>{job.title}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            )}

                            <Text style={styles.label}>Select Employee *</Text>
                            {formError ? (
                                <Text style={styles.errorText}>{formError}</Text>
                            ) : formLoading ? (
                                <ActivityIndicator size="small" color={Colors.primary[500]} style={{ marginVertical: 8 }} />
                            ) : employees.length === 0 ? (
                                <Text style={styles.emptyChipText}>No employees found.</Text>
                            ) : (
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
                                    {employees.map((emp) => (
                                        <TouchableOpacity
                                            key={emp._id}
                                            style={[
                                                styles.chip,
                                                selectedEmployee === emp._id && styles.chipSelected
                                            ]}
                                            onPress={() => setSelectedEmployee(emp._id)}
                                        >
                                            <Text style={[
                                                styles.chipText,
                                                selectedEmployee === emp._id && styles.chipTextSelected
                                            ]}>{emp.name}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            )}

                            <Text style={styles.label}>Notes</Text>
                            <TextInput
                                style={[styles.input, { height: 80 }]}
                                placeholder="Instructions..."
                                placeholderTextColor={Colors.slate[500]}
                                value={notes}
                                onChangeText={setNotes}
                                multiline
                            />

                            <TouchableOpacity
                                style={styles.submitButton}
                                onPress={handleAllocate}
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.submitButtonText}>Assign Work</Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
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
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    jobIcon: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    headerContent: {
        flex: 1,
    },
    jobTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 2,
    },
    employeeName: {
        fontSize: 14,
        color: Colors.slate[400],
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    detailsGrid: {
        flexDirection: 'row',
        gap: 12,
        backgroundColor: Colors.slate[900],
        padding: 12,
        borderRadius: 8,
    },
    detailItem: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 12,
        color: Colors.slate[500],
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
    },
    emptyText: {
        color: Colors.slate[400],
        textAlign: 'center',
        marginTop: 40,
        fontSize: 16,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: Colors.slate[900],
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: '85%',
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
    label: {
        color: Colors.slate[300],
        marginBottom: 8,
        fontSize: 14,
        fontWeight: '500',
        marginTop: 12,
    },
    input: {
        backgroundColor: Colors.slate[800],
        borderWidth: 1,
        borderColor: Colors.slate[700],
        borderRadius: 8,
        padding: 12,
        color: 'white',
        fontSize: 16,
    },
    chipContainer: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: Colors.slate[800],
        marginRight: 8,
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 8,
        flexWrap: 'wrap',
    },
    errorText: {
        color: '#f87171',
        fontSize: 13,
    },
    retryText: {
        color: Colors.primary[400],
        fontSize: 13,
        fontWeight: '600',
        marginLeft: 4,
    },
    emptyChipText: {
        color: Colors.slate[500],
        fontSize: 13,
        paddingVertical: 8,
    },
    chipSelected: {
        backgroundColor: Colors.primary[600],
        borderColor: Colors.primary[600],
    },
    chipText: {
        color: Colors.slate[300],
        fontSize: 14,
    },
    chipTextSelected: {
        color: 'white',
        fontWeight: '600',
    },
    submitButton: {
        backgroundColor: Colors.primary[600],
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 32,
        marginBottom: 40,
    },
    submitButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
