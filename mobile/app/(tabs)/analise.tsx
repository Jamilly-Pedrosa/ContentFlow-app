import { useCallback, useState } from 'react'; //useCallback adicionado para otimizar a função de filtro
import {
  ActivityIndicator,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';

import {
  CalendarBlank,
  CheckSquareOffset,
  HourglassMedium,
  NotePencil,
  Lightbulb,
  NoteBlank,
} from 'phosphor-react-native';

import { Container } from '../../components/layout/Container';
import { Header } from '../../components/layout/Header';

import EmptyAnalysis from '../../components/analise/EmptyAnalysis';
import MetricCard from '../../components/analise/MetricCard';
import PeriodFilter, {
  PeriodOption,
} from '../../components/filters/PeriodFilter';

import api from '../../utils/api';
import { getToken } from '../../utils/tokenServie';

// Tipagens
type PostStatus = 'Planejado' | 'Em andamento' | 'Postado';

type PostItem = {
  id: string;
  title: string;
  status: PostStatus;
  date: string;
  createdAt: string;
};

type IdeiaItem = {
  id: string;
  isPlanned: boolean;
};

export default function Analise() {
  // Estados
  const [selectedPeriod, setSelectedPeriod] =
    useState<PeriodOption>('Últimos 7 dias');

  const [myposts, setMyposts] = useState<PostItem[]>([]);
  const [ideias, setIdeias] = useState<IdeiaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Busca os dados da API
  useFocusEffect(
  useCallback(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setErrorMessage('');

        const token = await getToken();

        if (!token) {
          setErrorMessage('Usuário não autenticado.');
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [postsResponse, ideiasResponse] = await Promise.all([
          api.get('/getAllPosts', { headers }),
          api.get('/getAllIdeiasByUser', { headers }),
        ]);

        setMyposts(postsResponse.data.posts ?? []);
        setIdeias(ideiasResponse.data ?? []);

        console.log('Posts carregados:', postsResponse.data.posts);

        console.log(
          'Ideias retornadas pela API:',
          JSON.stringify(ideiasResponse.data, null, 2),
        );
      } catch (error: any) {
        console.error(
          'Erro ao carregar dados do Dashboard:',
          error.response?.data ?? error.message,
        );

        setErrorMessage(
          'Não foi possível carregar os dados do Dashboard.',
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []),
);

  // Calcula o início do período selecionado
  const getStartDate = () => {
    const data = new Date();

    switch (selectedPeriod) {
      case 'Últimos 7 dias':
        data.setDate(data.getDate() - 7);
        break;

      case 'Últimos 30 dias':
        data.setDate(data.getDate() - 30);
        break;

      case 'Últimos 3 meses':
        data.setMonth(data.getMonth() - 3);
        break;

      case 'Últimos 6 meses':
        data.setMonth(data.getMonth() - 6);
        break;

      case 'Este ano':
        data.setMonth(0, 1);
        data.setHours(0, 0, 0, 0);
        break;
    }

    return data;
  };

  const dataInicial = getStartDate();
  const dataFinal = new Date();

  // Filtra os posts pela data de criação
  const postsFiltrados = myposts.filter((post) => {
    const dataCriacao = new Date(post.createdAt);

    return dataCriacao >= dataInicial && dataCriacao <= dataFinal;
  });

  // Calcula as métricas dos posts
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const planejados = postsFiltrados.filter(
    (post) => post.status === 'Planejado',
  ).length;

  const postados = postsFiltrados.filter(
    (post) => post.status === 'Postado',
  ).length;

  const emProducao = postsFiltrados.filter(
    (post) => post.status === 'Em andamento',
  ).length;

  const pendentes = postsFiltrados.filter((post) => {
    if (post.status !== 'Planejado') return false;

    const dataPost = new Date(post.date);

    return dataPost < hoje;
  }).length;

  const ideiasFiltradas = ideias.filter((ideia) => {
  const dataCriacao = new Date(ideia.createdAt);

  return dataCriacao >= dataInicial &&
         dataCriacao <= dataFinal;
  });

  // Calcula as métricas das ideias
  const criadas = ideiasFiltradas.length;

  const usadas = ideiasFiltradas.filter(
    (ideia) => ideia.isPlanned === true,
  ).length;

  // Renderização
  return (
    <SafeAreaView className="flex-1">
      <Container className="flex-1">
        <Header
          title="Dashboard"
          onBackPress={() => router.back()}
        />

        {loading ? (
          // Carregamento
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#6554EE" />
          </View>
        ) : errorMessage ? (
          // Erro
          <View className="flex-1 items-center justify-center">
            <Text className="text-center">
              {errorMessage}
            </Text>
          </View>
        ) : myposts.length === 0 && ideias.length === 0 ? (
          // Estado vazio
          <View className="flex-1 pb-14 items-center justify-center">
            <EmptyAnalysis />
          </View>
        ) : (
          // Dashboard com métricas
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
          >
            {/* Filtro de período */}
            <View className="mt-8">
              <PeriodFilter
                selectedPeriod={selectedPeriod}
                onChange={setSelectedPeriod}
              />
            </View>

            {/* Seção Posts */}
            <View className="mt-6">
              <Text className="font-poppins-semibold text-body-text mb-2 mt-4">
                Posts
              </Text>
              <Text className="font-poppins text-small-text text-gray-900 mb-4">
                Acompanhe os status dos seus posts 
              </Text>

              <View className="flex-row flex-wrap justify-between gap-y-3">
                <View className="w-[48%]">
                  <MetricCard
                    title="Planejados"
                    value={planejados}
                    icon={
                      <CalendarBlank size={24} color="#F59E0B" />
                    }
                    iconBackground="#FEF3C7"
                  />
                </View>

                <View className="w-[48%]">
                  <MetricCard
                    title="Postados"
                    value={postados}
                    icon={
                      <CheckSquareOffset size={24} color="#16A34A" />
                    }
                    iconBackground="#DCFCE7"
                  />
                </View>

                <View className="w-[48%]">
                  <MetricCard
                    title="Pendentes"
                    value={pendentes}
                    icon={
                      <HourglassMedium size={24} color="#DC2626" />
                    }
                    iconBackground="#FEE2E2"
                  />
                </View>

                <View className="w-[48%]">
                  <MetricCard
                    title="Em Produção"
                    value={emProducao}
                    icon={
                      <NotePencil size={24} color="#097FEB" />
                    }
                    iconBackground="#EEF5FE"
                  />
                </View>
              </View>
            </View>

            {/* Seção Banco de Ideias */}
            <View className="mt-6">
              <Text className="font-poppins-semibold text-body-text mb-2 mt-4">
                Banco de ideias
              </Text>
              <Text className="font-poppins text-small-text text-gray-900 mb-4">
                Ideias que podem se tornar novos posts 
              </Text>

              <View className="flex-row flex-wrap justify-between gap-y-3">
                <View className="w-[48%]">
                  <MetricCard
                    title="Criadas"
                    value={criadas}
                    icon={
                      <Lightbulb size={24} color="#6554EE" />
                    }
                    iconBackground="#EAE7FD"
                  />
                </View>

                <View className="w-[48%]">
                  <MetricCard
                    title="Usadas"
                    value={usadas}
                    icon={
                      <NoteBlank size={24} color="#16A34A" />
                    }
                    iconBackground="#DCFCE7"
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        )}
      </Container>
    </SafeAreaView>
  );
}
