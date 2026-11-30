
import { View, ScrollView, Text } from 'react-native';
import EmptyIdeias from '../../../components/ideias/EmptyIdeias';

import api from '../../../utils/api';
import { getToken } from '../../../utils/tokenServie';
import { useEffect, useState } from 'react';
import IdeiaCard from '../../../components/posts/IdeaCard';
import { useRouter } from 'expo-router';
import ContentFilters from '@/components/filters/ContentFilters';

export default function Ideias() {
  const router = useRouter();

  const [ideias, setIdeias] = useState<any[]>([]);
  const [activeFilter, setActiveFilter] = useState('Todos');

  // Buscar ideias do usuário
  useEffect(() => {
    const fetchIdeias = async () => {
      try {
        const token = await getToken();

        if (!token) {
          throw new Error('Token não encontrado. Faça login novamente.');
        }

        const response = await api.get('/getAllIdeiasByUser', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setIdeias(response.data);
      } catch (error: any) {
        console.error(
          'Erro ao buscar ideias:',
          error.response?.status,
          error.response?.data ?? error.message,
        );
      }
    };

    fetchIdeias();
  }, []);

  // Navegar para detalhes da ideia
  const handleViewDetails = (ideia: any) => {
    router.push({
      pathname: '/(details)/ideias/detalhes/[id]',
      params: { id: String(ideia.id) },
    });
  };

  const usadas = ideias.filter(
    (ideia) => ideia.isPlanned === true
  ).length;

  const postFilters = [
    {
      label: 'Todas',
      value: 'Todos',
      count: ideias.length,
    },
    {
      label: 'Usadas',
      value: 'Usadas',
      count: usadas,
    },
  ];

  // Filtrar ideias
  const filteredIdeias = ideias.filter((ideia) => {
    if (activeFilter === 'Todos') {
      return true;
    }

    if (activeFilter === 'Usadas') {
      return ideia.isPlanned === true;
    }

    return true;
  });

  // Transformar ideia em post
  const planejar = async (ideia: any) => {
    if (!ideia) {
      console.error('Ideia não encontrada!');
      return;
    }

    try {
      const token = await getToken();

      if (!token) {
        throw new Error('Token não encontrado. Faça login novamente.');
      }

      await api.post(
        `/transformInPost/${ideia.id}`,
        {
          title: ideia.title,
          content: ideia.content,
          status: 'Planejado',
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      router.replace('/(tabs)/posts/ideias');
    } catch (error: any) {
      console.error(
        'Erro ao transformar ideia em post:',
        error.response?.status,
        error.response?.data ?? error.message,
      );
    }
  };

  // Excluir ideia
  const deleteIdeia = async (id: number) => {
    try {
      const token = await getToken();

      if (!token) {
        throw new Error('Token não encontrado. Faça login novamente.');
      }

      await api.delete(`/deleteIdeia/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setIdeias((prev) => prev.filter((ideia) => ideia.id !== id));
    } catch (error: any) {
      console.error(
        'Erro ao deletar ideia:',
        error.response?.status,
        error.response?.data ?? error.message,
      );
    }
  };

  return (
    <View className="flex-1">
      {ideias.length === 0 ? (
        <EmptyIdeias />
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Filtros */}
          <ContentFilters
            filters={postFilters}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
          />

          {/* Lista de ideias filtradas */}
          {filteredIdeias.map((ideia: any) => (
            <IdeiaCard
              key={ideia.id}
              title={ideia.title}
              onPress={() => handleViewDetails(ideia)}
              onDetails={() => handleViewDetails(ideia)}
              onPlan={() => planejar(ideia)}
              onDelete={() => deleteIdeia(ideia.id)}
              onEdit={() =>
                router.push({
                  pathname: '/(creation)/ideia/[id]',
                  params: { id: String(ideia.id) },
                })
              }
              isUsed={ideia.isPlanned}
            />
          ))}

          {/* Mensagem quando o filtro não encontra resultados */}
          {filteredIdeias.length === 0 && (
            <View className="items-center py-10">
              <Text className="font-poppins-medium text-heading-3 text-text">
                Nenhuma ideia encontrada neste filtro.
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}
