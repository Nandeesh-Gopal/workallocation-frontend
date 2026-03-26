import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Modal, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';
import { CheckCircle, Banknote, Play, Clock, MapPin } from 'lucide-react-native';
import { router } from 'expo-router';

export default function EmployeeDashboard() {
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedJob, setSelectedJob] = useState<any>(null);
    const [units, setUnits] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const navigateToFinance = () => {
        router.push('/(finance)/dashboard');
    };

    const fetchJobs = async () => {
        try {
            const response = await api.get('/allocations/my-today');
            setJobs(response.data);
        } catch (error) {
            console.log('Error fetching jobs', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleStartJob = async (job: any) => {
        try {
            await api.put(`/allocations/${job._id}`, {
                status: 'in-progress'
            });
            fetchJobs();
            Alert.alert('Started', 'Job marked as in-progress');
        } catch (error) {
            Alert.alert('Error', 'Failed to start job');
        }
    };

    const handleCompletePress = (job: any) => {
        setSelectedJob(job);
        setModalVisible(true);
        setUnits(job.targetUnits ? String(job.targetUnits) : '');
    };

    const submitCompletion = async () => {
        if (!units) {
            Alert.alert('Error', 'Please enter completed units');
            return;
        }

        setSubmitting(true);
        try {
            const response = await api.put(`/allocations/${selectedJob._id}`, {
                status: 'completed',
                completedCount: parseInt(units)
            });
            setModalVisible(false);
            fetchJobs();

            // Show earned wage in the confirmation
            const earnedWage = response.data?.allocation?.calculatedWage;
            if (earnedWage && earnedWage > 0) {
                Alert.alert(
                    '✅ Work Completed!',
                    `Great job! You earned ₹${earnedWage.toFixed(2)} for ${units} units.\n\nThis has been recorded in your wage history.`,
                    [{ text: 'View History', style: 'default' }, { text: 'OK' }]
                );
            } else {
                Alert.alert('Success', 'Job marked as completed!');
            }
        } catch {
            Alert.alert('Error', 'Failed to update job');
        } finally {
            setSubmitting(false);
        }
    };

    const renderJob = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.jobTitle}>{item.job?.title || 'Unknown Job'}</Text>
                <View style={[styles.badge,
                item.status === 'completed' ? styles.badgeCompleted :
                    item.status === 'in-progress' ? styles.badgeProgress : styles.badgeAssigned
                ]}>
                    <Text style={[styles.badgeText,
                    item.status === 'completed' ? styles.textCompleted :
                        item.status === 'in-progress' ? styles.textProgress : styles.textAssigned
                    ]}>
                        {item.status.replace('-', ' ').toUpperCase()}
                    </Text>
                </View>
            </View>

            {item.job?.location?.address ? (
                <View style={styles.locationRow}>
                    <MapPin color={Colors.slate[400]} size={13} />
                    <Text style={styles.locationText} numberOfLines={1}>{item.job.location.address}</Text>
                </View>
            ) : null}

            <View style={styles.detailsRow}>
                <Text style={styles.detailText}>Target: {item.targetUnits || item.job?.targetCount || 0}</Text>
                <Text style={styles.detailText}>Rate: ₹{item.job?.wagePerUnit || item.job?.ratePerUnit}/unit</Text>
            </View>

            {item.status === 'completed' ? (
                <View style={styles.wageContainer}>
                    <Text style={styles.wageLabel}>Earned Wage</Text>
                    <Text style={styles.wageAmount}>₹{item.calculatedWage || 0}</Text>
                </View>
            ) : (
                <View style={styles.actions}>
                    {item.status === 'assigned' && (
                        <TouchableOpacity
                            style={[styles.button, styles.startButton]}
                            onPress={() => handleStartJob(item)}
                        >
                            <Play color="white" size={20} fill="white" />
                            <Text style={styles.buttonText}>Start Work</Text>
                        </TouchableOpacity>
                    )}

                    {(item.status === 'assigned' || item.status === 'in-progress') && (
                        <TouchableOpacity
                            style={[styles.button, styles.completeButton]}
                            onPress={() => handleCompletePress(item)}
                        >
                            <CheckCircle color="white" size={20} />
                            <Text style={styles.buttonText}>Complete</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Jobs</Text>
                <TouchableOpacity onPress={navigateToFinance} style={styles.financeButton}>
                    <Banknote color="white" size={20} />
                    <Text style={styles.financeButtonText}>Wallet</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={jobs}
                renderItem={renderJob}
                keyExtractor={(item: any) => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchJobs} tintColor={Colors.primary[500]} />}
                ListEmptyComponent={<Text style={styles.emptyText}>No jobs assigned for today.</Text>}
            />

            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Complete Job</Text>
                        <Text style={styles.modalSubtitle}>How many units did you complete?</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Ex. 100"
                            placeholderTextColor={Colors.slate[500]}
                            keyboardType="numeric"
                            value={units}
                            onChangeText={setUnits}
                        />

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, styles.submitButton]}
                                onPress={submitCompletion}
                                disabled={submitting}
                            >
                                {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.submitButtonText}>Submit</Text>}
                            </TouchableOpacity>
                        </View>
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
    listContent: {
        padding: 20,
    },
    card: {
        backgroundColor: Colors.card.background,
        borderColor: Colors.card.border,
        borderWidth: 1,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    jobTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        marginLeft: 8,
    },
    badgeAssigned: {
        borderColor: Colors.blue[600],
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
    },
    badgeProgress: {
        borderColor: 'orange',
        backgroundColor: 'rgba(255, 165, 0, 0.1)',
    },
    badgeCompleted: {
        borderColor: Colors.primary[500],
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    textAssigned: { color: Colors.blue[400] },
    textProgress: { color: 'orange' },
    textCompleted: { color: Colors.primary[400] },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginBottom: 10,
    },
    locationText: {
        color: Colors.slate[400],
        fontSize: 12,
        flex: 1,
    },
    detailsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    detailText: {
        color: Colors.slate[300],
        backgroundColor: Colors.slate[800],
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        fontSize: 12,
        overflow: 'hidden',
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
    },
    button: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 8,
        gap: 8,
    },
    startButton: {
        backgroundColor: Colors.blue[600],
    },
    completeButton: {
        backgroundColor: Colors.primary[600],
    },
    buttonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
    wageContainer: {
        marginTop: 8,
        backgroundColor: Colors.primary[900] || '#14532d',
        padding: 12,
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderColor: Colors.primary[700],
        borderWidth: 1,
    },
    wageLabel: {
        color: Colors.primary[100],
        fontWeight: '600',
    },
    wageAmount: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 18,
    },
    emptyText: {
        color: Colors.slate[400],
        textAlign: 'center',
        marginTop: 40,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: Colors.slate[800],
        borderRadius: 20,
        padding: 24,
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 8,
    },
    modalSubtitle: {
        color: Colors.slate[400],
        marginBottom: 20,
    },
    input: {
        backgroundColor: Colors.slate[900],
        borderWidth: 1,
        borderColor: Colors.slate[600],
        borderRadius: 12,
        padding: 16,
        color: 'white',
        fontSize: 18,
        marginBottom: 24,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 12,
    },
    modalButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: Colors.slate[700],
    },
    submitButton: {
        backgroundColor: Colors.primary[600],
    },
    cancelButtonText: {
        color: 'white',
        fontWeight: '600',
    },
    submitButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingBottom: 0,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
    },
    financeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.slate[800],
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
        borderWidth: 1,
        borderColor: Colors.slate[700],
    },
    financeButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
});
