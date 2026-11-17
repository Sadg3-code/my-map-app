import { useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const kaupungit = [
  { id: '1', nimi: 'Kaikki kaupungit', arvo: null },
  { id: '3', nimi: 'Jyväskylä', arvo: 'Jyväskylä' },
  { id: '4', nimi: 'Helsinki', arvo: 'Helsinki' },
  { id: '5', nimi: 'Tampere', arvo: 'Tampere' },
  { id: '6', nimi: 'Turku', arvo: 'Turku' },
  { id: '7', nimi: 'Oulu', arvo: 'Oulu' },
  { id: '8', nimi: 'Kuopio', arvo: 'Kuopio' },
];

interface KaupunkiValikkoProps {
  valittuKaupunki: string | null;
  onValitseKaupunki: (arvo: string | null) => void;
}

export default function KaupunkiValikko({ valittuKaupunki, onValitseKaupunki }: KaupunkiValikkoProps) {
  const [nakyy, setNakyy] = useState(false);

  function kasitteleValinta(arvo: string | null) {
    onValitseKaupunki(arvo);
    setNakyy(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.painike} 
        onPress={() => setNakyy(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.nuoli}>Ϙ</Text>
      </TouchableOpacity>

      <Modal
        visible={nakyy}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setNakyy(false)}
      >
        <TouchableOpacity 
          style={styles.modalTausta} 
          activeOpacity={1} 
          onPress={() => setNakyy(false)}
        >
          <View style={styles.modalSisalto}>
            <Text style={styles.otsikko}>Valitse kaupunki</Text>
            
            <FlatList
              data={kaupungit}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.listaItem,
                    valittuKaupunki === item.arvo && styles.aktiivinenItem
                  ]}
                  onPress={() => kasitteleValinta(item.arvo)}
                >
                  <Text style={[
                    styles.listaItemTeksti,
                    valittuKaupunki === item.arvo && styles.aktiivinenItemTeksti
                  ]}>
                    {item.nimi}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    alignSelf: 'flex-start',
  },
  painike: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  painikeTeksti: {
    fontSize: 16,
    color: '#333',
  },
  nuoli: {
    fontSize: 12,
    color: '#666',
  },
  modalTausta: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSisalto: {
    width: '80%',
    maxHeight: '60%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  otsikko: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#111',
  },
  listaItem: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  aktiivinenItem: {
    backgroundColor: '#f0f4ff',
    borderRadius: 6,
  },
  listaItemTeksti: {
    fontSize: 16,
    color: '#333',
  },
  aktiivinenItemTeksti: {
    fontWeight: 'bold',
    color: '#0066cc',
  },
});