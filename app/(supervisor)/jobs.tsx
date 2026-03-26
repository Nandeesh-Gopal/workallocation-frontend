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
} from 'react-native';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

interface Job {
    _id: string;
    title: string;
    description: string;
    targetCount: number;
    wagePerUnit: number;
    location: {
        lat?: number;
        lng?: number;
        address: string;
    };
    isActive: boolean;
}

export default function Jobs() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Modal state
    const [modalVisible, setModalVisible] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Form data
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [targetCount, setTargetCount] = useState('');
    const [wagePerUnit, setWagePerUnit] = useState('');
    const [address, setAddress] = useState('');

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await api.get('/jobs');
            setJobs(response.data);
        } catch (error) {
            console.error('Error fetching jobs:', error);
            Alert.alert('Error', 'Failed to fetch jobs');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleCreateJob = async () => {
        if (!title || !description || !targetCount || !wagePerUnit || !address) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/jobs', {
                title,
                description,
                targetCount: Number(targetCount),
                wagePerUnit: Number(wagePerUnit),
                location: {
                    address
                }
            });
            Alert.alert('Success', 'Job created successfully');
            setModalVisible(false);
            resetForm();
            fetchJobs();
        } catch (error: any) {
            console.error('Create job error:', error);
            Alert.alert('Error', error.response?.data?.message || 'Failed to create job');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteJob = async (id: string, jobTitle: string) => {
        Alert.alert(
            'Delete Job',
            `Are you sure you want to delete "${jobTitle}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/jobs/${id}`);
                            Alert.alert('Success', 'Job deleted successfully');
                            fetchJobs();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete job');
                        }
                    }
                }
            ]
        );
    };

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setTargetCount('');
        setWagePerUnit('');
        setAddress('');
    };

    const renderJobCard = ({ item }: { item: Job }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={styles.jobIcon}>
                    <Ionicons name="briefcase-outline" size={24} color={Colors.primary[400]} />
                </View>
                <View style={styles.headerContent}>
                    <Text style={styles.jobTitle}>{item.title}</Text>
                    <Text style={styles.jobDescription} numberOfLines={2}>
                        {item.description}
                    </Text>
                </View>
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteJob(item._id, item.title)}
                >
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                </TouchableOpacity>
            </View>

            <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Target units</Text>
                    <Text style={styles.detailValue}>{item.targetCount}</Text>
                </View>
                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Wage/Unit</Text>
                    <Text style={styles.detailValue}>₹{item.wagePerUnit}</Text>
                </View>
            </View>

            <View style={styles.locationContainer}>
                <Ionicons name="location-outline" size={16} color={Colors.slate[400]} />
                <Text style={styles.locationText}>{item.location?.address || 'No address specified'}</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Jobs</Text>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setModalVisible(true)}
                >
                    <Ionicons name="add" size={24} color="white" />
                    <Text style={styles.addButtonText}>New Job</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={Colors.primary[500]} style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={jobs}
                    renderItem={renderJobCard}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContainer}
                    onRefresh={() => {
                        setRefreshing(true);
                        fetchJobs();
                    }}
                    refreshing={refreshing}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No active jobs found. Create one to get started.</Text>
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
                            <Text style={styles.modalTitle}>Create New Job</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.slate[400]} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <Text style={styles.label}>Job Title *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex. Banana Leaf Cutting"
                                placeholderTextColor={Colors.slate[500]}
                                value={title}
                                onChangeText={setTitle}
                            />

                            <Text style={styles.label}>Description *</Text>
                            <TextInput
                                style={[styles.input, { height: 80 }]}
                                placeholder="Details about the work..."
                                placeholderTextColor={Colors.slate[500]}
                                value={description}
                                onChangeText={setDescription}
                                multiline
                            />

                            <View style={styles.row}>
                                <View style={styles.col}>
                                    <Text style={styles.label}>Target Count *</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Ex. 1000"
                                        placeholderTextColor={Colors.slate[500]}
                                        value={targetCount}
                                        onChangeText={setTargetCount}
                                        keyboardType="numeric"
                                    />
                                </View>
                                <View style={styles.colD}>
                                    <Text style={styles.label}>Wage per Unit (₹) *</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Ex. 2.50"
                                        placeholderTextColor={Colors.slate[500]}
                                        value={wagePerUnit}
                                        onChangeText={setWagePerUnit}
                                        keyboardType="numeric"
                                    />
                                </View>
                            </View>

                            <Text style={styles.label}>Location / Address *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Farm location or facility address..."
                                placeholderTextColor={Colors.slate[500]}
                                value={address}
                                onChangeText={setAddress}
                            />

                            <TouchableOpacity
                                style={styles.submitButton}
                                onPress={handleCreateJob}
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.submitButtonText}>Create Job</Text>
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
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    jobIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: 'rgba(56, 189, 248, 0.1)',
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
        marginBottom: 4,
    },
    jobDescription: {
        fontSize: 14,
        color: Colors.slate[400],
        lineHeight: 20,
    },
    deleteButton: {
        padding: 8,
    },
    detailsGrid: {
        flexDirection: 'row',
        gap: 12,
        backgroundColor: Colors.slate[900],
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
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
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: Colors.slate[700],
    },
    locationText: {
        color: Colors.slate[400],
        fontSize: 14,
        flex: 1,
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
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    col: {
        flex: 1,
    },
    colD: {
        flex: 1,
        marginLeft: 8,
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
