// App.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  ActivityIndicator,
  StatusBar,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Types
interface ApiResponse {
  token?: string;
  message?: string;
  error?: string;
}

interface SignatureData {
  token_requester: string;
  uuid: string;
  status: 'draft' | 'sent' | 'completed' | 'declined' | 'expired' | 'void' | 'deleted';
  created: string;
  expires: string;
  signers: SignerData[];
  files: FileData[];
}

interface SignerData {
  uuid: string;
  name: string;
  email: string;
  status: 'waiting' | 'sent' | 'viewed' | 'signed' | 'declined' | 'validated' | 'nonvalidated' | 'error';
  type: 'signer' | 'validator' | 'witness';
}

interface FileData {
  filename: string;
  pages: number;
  filesize: number;
}

interface NewSignatureForm {
  signerName: string;
  signerEmail: string;
  subject: string;
  message: string;
}

// Configuración de la API
const API_CONFIG = {
  baseUrl: 'https://api.ilovepdf.com/v1',
  publicKey: 'project_public_d552ed91a545a8e15437b57e63681588_ZmJwic6b72bdbfee0faceee32398c672c9dec',
  secretKey: 'secret_key_b2375eebbd80212179deec448e2785f5_AJvsh1d7171315bf649402a75bf9321a52317',
};

// Hook para autenticación
const useAuth = () => {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const authenticate = async (): Promise<string | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_CONFIG.baseUrl}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          public_key: API_CONFIG.publicKey,
        }),
      });

      const data: ApiResponse = await response.json();
      
      if (response.ok && data.token) {
        setToken(data.token);
        return data.token;
      } else {
        throw new Error(data.message || 'Error de autenticación');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error de conexión';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { token, authenticate, loading, error };
};

// Componente principal
const App: React.FC = () => {
  const { token, authenticate, loading: authLoading, error: authError } = useAuth();
  const [activeTab, setActiveTab] = useState<'home' | 'signatures' | 'tools'>('home');
  const [signatures, setSignatures] = useState<SignatureData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    authenticate();
  }, []);

  // Componente de navegación inferior
  const BottomNavigation: React.FC = () => (
    <View style={styles.bottomNav}>
      <TouchableOpacity
        style={[styles.navButton, activeTab === 'home' && styles.activeNavButton]}
        onPress={() => setActiveTab('home')}
      >
        <Ionicons
          name="home"
          size={24}
          color={activeTab === 'home' ? '#fff' : '#666'}
        />
        <Text style={[styles.navText, activeTab === 'home' && styles.activeNavText]}>
          Inicio
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.navButton, activeTab === 'signatures' && styles.activeNavButton]}
        onPress={() => setActiveTab('signatures')}
      >
        <Ionicons
          name="create"
          size={24}
          color={activeTab === 'signatures' ? '#fff' : '#666'}
        />
        <Text style={[styles.navText, activeTab === 'signatures' && styles.activeNavText]}>
          Firmas
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.navButton, activeTab === 'tools' && styles.activeNavButton]}
        onPress={() => setActiveTab('tools')}
      >
        <Ionicons
          name="build"
          size={24}
          color={activeTab === 'tools' ? '#fff' : '#666'}
        />
        <Text style={[styles.navText, activeTab === 'tools' && styles.activeNavText]}>
          Herramientas
        </Text>
      </TouchableOpacity>
    </View>
  );

  // Pantalla de inicio
  const HomeScreen: React.FC = () => (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>iLovePDF API</Text>
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: token ? '#27ae60' : '#e74c3c' }]} />
          <Text style={styles.statusText}>
            {token ? 'Conectado' : 'Desconectado'}
          </Text>
        </View>
      </View>

      {authError && (
        <View style={styles.errorCard}>
          <Ionicons name="alert-circle" size={20} color="#e74c3c" />
          <Text style={styles.errorText}>{authError}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Funcionalidades Disponibles</Text>
        <View style={styles.featureList}>
          <FeatureItem
            icon="create"
            title="Firmas Digitales"
            description="Crear y gestionar solicitudes de firma"
          />
          <FeatureItem
            icon="document-text"
            title="Procesamiento PDF"
            description="Comprimir, convertir y editar PDFs"
          />
          <FeatureItem
            icon="download"
            title="Descargas"
            description="Descargar archivos originales y firmados"
          />
          <FeatureItem
            icon="notifications"
            title="Recordatorios"
            description="Enviar recordatorios automáticos"
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>API Status</Text>
        <View style={styles.apiInfo}>
          <Text style={styles.apiInfoText}>
            <Text style={styles.label}>Public Key:</Text> {API_CONFIG.publicKey.substring(0, 20)}...
          </Text>
          <Text style={styles.apiInfoText}>
            <Text style={styles.label}>Auth:</Text> {token ? 'JWT Token activo' : 'No autenticado'}
          </Text>
          <Text style={styles.apiInfoText}>
            <Text style={styles.label}>Cifrado:</Text> SSL + Opcional
          </Text>
        </View>
      </View>

      {!token && (
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={authenticate}
          disabled={authLoading}
        >
          {authLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="refresh" size={20} color="#fff" />
              <Text style={styles.primaryButtonText}>Reconectar</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </ScrollView>
  );

  // Pantalla de firmas
  const SignaturesScreen: React.FC = () => {
    const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
    const [formData, setFormData] = useState<NewSignatureForm>({
      signerName: '',
      signerEmail: '',
      subject: 'Solicitud de Firma Digital',
      message: 'Por favor, revisa y firma el documento adjunto.',
    });

    const testSignatureAPI = async (): Promise<void> => {
      if (!token) {
        Alert.alert('Error', 'No hay conexión con la API');
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${API_CONFIG.baseUrl}/start/sign`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          Alert.alert(
            '✅ Conexión Exitosa',
            'API de firmas funcionando correctamente.\n\nPara crear una firma completa necesitas:\n• Subir archivo PDF\n• Configurar firmantes\n• Enviar solicitud'
          );
        } else {
          Alert.alert('❌ Error API', 'Error al conectar con el servicio de firmas');
        }
      } catch (error) {
        Alert.alert('❌ Error', 'Error de conexión con la API');
      } finally {
        setLoading(false);
      }
    };

    const createSignatureDemo = (): void => {
      if (!formData.signerName || !formData.signerEmail) {
        Alert.alert('Error', 'Por favor completa los campos obligatorios');
        return;
      }

      Alert.alert(
        'Demostración',
        `Solicitud configurada para:\n\n👤 ${formData.signerName}\n📧 ${formData.signerEmail}\n\nEn una implementación completa, aquí se subiría el PDF y se enviaría la solicitud.`,
        [
          { text: 'Entendido', onPress: () => setShowCreateModal(false) }
        ]
      );
    };

    return (
      <View style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
          <View style={styles.header}>
            <Text style={styles.title}>Gestión de Firmas</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowCreateModal(true)}
            >
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Acciones Rápidas</Text>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={testSignatureAPI}
              disabled={loading || !token}
            >
              {loading ? (
                <ActivityIndicator color="#e74c3c" />
              ) : (
                <Ionicons name="flash" size={20} color="#e74c3c" />
              )}
              <Text style={styles.actionButtonText}>Probar API de Firmas</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Estados de Solicitud</Text>
            <View style={styles.statusList}>
              <StatusItem status="draft" label="Borrador" color="#f39c12" />
              <StatusItem status="sent" label="Enviado" color="#3498db" />
              <StatusItem status="completed" label="Completado" color="#27ae60" />
              <StatusItem status="declined" label="Rechazado" color="#e74c3c" />
              <StatusItem status="expired" label="Expirado" color="#95a5a6" />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Flujo de Trabajo</Text>
            <View style={styles.workflowSteps}>
              <WorkflowStep step="1" title="Subir PDF" description="Upload del archivo a firmar" />
              <WorkflowStep step="2" title="Configurar" description="Posiciones y firmantes" />
              <WorkflowStep step="3" title="Enviar" description="Solicitud por email" />
              <WorkflowStep step="4" title="Seguimiento" description="Monitoreo de estado" />
            </View>
          </View>
        </ScrollView>

        {/* Modal de crear firma */}
        <Modal
          visible={showCreateModal}
          animationType="slide"
          presentationStyle="pageSheet"
        >
          <SafeAreaProvider>
            <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Nueva Solicitud</Text>
              <TouchableOpacity onPress={createSignatureDemo}>
                <Text style={styles.saveButton}>Crear</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nombre del Firmante *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.signerName}
                  onChangeText={(text) => setFormData({ ...formData, signerName: text })}
                  placeholder="Ingresa el nombre completo"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email del Firmante *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.signerEmail}
                  onChangeText={(text) => setFormData({ ...formData, signerEmail: text })}
                  placeholder="email@ejemplo.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Asunto del Email</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.subject}
                  onChangeText={(text) => setFormData({ ...formData, subject: text })}
                  placeholder="Asunto del correo"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mensaje Personalizado</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={formData.message}
                  onChangeText={(text) => setFormData({ ...formData, message: text })}
                  placeholder="Mensaje para el firmante..."
                  multiline
                  numberOfLines={4}
                />
              </View>
            </ScrollView>
          </SafeAreaView>
          </SafeAreaProvider>
        </Modal>
      </View>
    );
  };

  // Pantalla de herramientas
  const ToolsScreen: React.FC = () => {
    const tools = [
      { id: 'compress', name: 'Comprimir PDF', icon: 'contract', endpoint: 'compress' },
      { id: 'merge', name: 'Combinar PDF', icon: 'layers', endpoint: 'merge' },
      { id: 'split', name: 'Dividir PDF', icon: 'cut', endpoint: 'split' },
      { id: 'convert', name: 'Convertir Office', icon: 'document', endpoint: 'officepdf' },
      { id: 'protect', name: 'Proteger PDF', icon: 'lock-closed', endpoint: 'protect' },
      { id: 'unlock', name: 'Desbloquear PDF', icon: 'lock-open', endpoint: 'unlock' },
    ];

    const startTool = async (toolName: string, endpoint: string): Promise<void> => {
      if (!token) {
        Alert.alert('Error', 'No hay conexión con la API');
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${API_CONFIG.baseUrl}/start/${endpoint}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          Alert.alert(
            '✅ Herramienta Lista',
            `${toolName} iniciado correctamente.\n\nFlujo completo:\n1. Subir archivos\n2. Configurar parámetros\n3. Procesar\n4. Descargar resultado`
          );
        } else {
          Alert.alert('❌ Error', `Error al iniciar ${toolName}`);
        }
      } catch (error) {
        Alert.alert('❌ Error', 'Error de conexión');
      } finally {
        setLoading(false);
      }
    };

    return (
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Herramientas PDF</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Herramientas Disponibles</Text>
          <View style={styles.toolsGrid}>
            {tools.map((tool) => (
              <TouchableOpacity
                key={tool.id}
                style={styles.toolCard}
                onPress={() => startTool(tool.name, tool.endpoint)}
                disabled={loading || !token}
              >
                {loading ? (
                  <ActivityIndicator color="#e74c3c" />
                ) : (
                  <Ionicons name={tool.icon as any} size={28} color="#e74c3c" />
                )}
                <Text style={styles.toolName}>{tool.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Proceso API</Text>
          <View style={styles.apiProcess}>
            <ProcessStep number="1" title="Start" endpoint={`/start/{tool}`} />
            <ProcessStep number="2" title="Upload" endpoint="/upload" />
            <ProcessStep number="3" title="Process" endpoint="/process" />
            <ProcessStep number="4" title="Download" endpoint="/download/{task}" />
          </View>
        </View>
      </ScrollView>
    );
  };

  // Componentes auxiliares
  const FeatureItem: React.FC<{ icon: string; title: string; description: string }> = ({
    icon,
    title,
    description,
  }) => (
    <View style={styles.featureItem}>
      <Ionicons name={icon as any} size={20} color="#e74c3c" />
      <View style={styles.featureText}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDescription}>{description}</Text>
      </View>
    </View>
  );

  const StatusItem: React.FC<{ status: string; label: string; color: string }> = ({
    status,
    label,
    color,
  }) => (
    <View style={styles.statusItem}>
      <View style={[styles.statusIndicator, { backgroundColor: color }]} />
      <Text style={styles.statusLabel}>{label}</Text>
      <Text style={styles.statusCode}>({status})</Text>
    </View>
  );

  const WorkflowStep: React.FC<{ step: string; title: string; description: string }> = ({
    step,
    title,
    description,
  }) => (
    <View style={styles.workflowStep}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{step}</Text>
      </View>
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepDescription}>{description}</Text>
      </View>
    </View>
  );

  const ProcessStep: React.FC<{ number: string; title: string; endpoint: string }> = ({
    number,
    title,
    endpoint,
  }) => (
    <View style={styles.processStep}>
      <Text style={styles.processNumber}>{number}</Text>
      <View style={styles.processContent}>
        <Text style={styles.processTitle}>{title}</Text>
        <Text style={styles.processEndpoint}>{endpoint}</Text>
      </View>
    </View>
  );

  // Renderizar pantalla activa
  const renderActiveScreen = (): React.ReactNode => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen />;
      case 'signatures':
        return <SignaturesScreen />;
      case 'tools':
        return <ToolsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        {renderActiveScreen()}
        <BottomNavigation />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  addButton: {
    backgroundColor: '#e74c3c',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffeaea',
    margin: 20,
    marginTop: 0,
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    flex: 1,
  },
  card: {
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 10,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 15,
  },
  featureList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  featureDescription: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 2,
  },
  apiInfo: {
    gap: 8,
  },
  apiInfoText: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  label: {
    fontWeight: '600',
    color: '#2c3e50',
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: '#e74c3c',
    margin: 20,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  actionButtonText: {
    color: '#e74c3c',
    fontSize: 16,
    fontWeight: '500',
  },
  statusList: {
    gap: 12,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2c3e50',
    flex: 1,
  },
  statusCode: {
    fontSize: 12,
    color: '#7f8c8d',
    fontFamily: 'monospace',
  },
  workflowSteps: {
    gap: 16,
  },
  workflowStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e74c3c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  stepDescription: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  toolCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    minHeight: 80,
    justifyContent: 'center',
  },
  toolName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2c3e50',
    textAlign: 'center',
  },
  apiProcess: {
    gap: 12,
  },
  processStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  processNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e74c3c',
    width: 20,
  },
  processContent: {
    flex: 1,
  },
  processTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  processEndpoint: {
    fontSize: 12,
    color: '#7f8c8d',
    fontFamily: 'monospace',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e1e8ed',
    paddingBottom: 20,
    paddingTop: 8,
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
    gap: 4,
  },
  activeNavButton: {
    backgroundColor: '#e74c3c',
    marginHorizontal: 8,
    borderRadius: 12,
  },
  navText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  activeNavText: {
    color: '#fff',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e8ed',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
  },
  saveButton: {
    color: '#e74c3c',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
});

export default App;