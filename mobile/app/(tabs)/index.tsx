
import {
  Pressable,
  ScrollView,
  Text,
  View,
  Image
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../utils/api';
import { getToken } from '../../utils/tokenServie';
import { useState } from 'react';

import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import NotificationDropdown from "../../components/notification/NotificationDropDown";

import {
  UserCircleIcon,
  NoteBlankIcon,
  NotePencilIcon,
  CheckSquareIcon,
  CaretRightIcon,
} from 'phosphor-react-native';

import { useUser } from '../../contexts/userContext';

import { PostCard } from '../../components/posts/PostCard';
import CardStatusPost from '../../components/posts/CardStatusPost';
import { router } from 'expo-router';

export default function TabOneScreen() {
  const [ideiasPlanejadas, setIdeiasPlanejadas] = useState(0);
  const [ideiasEmAndamento, setIdeiasEmAndamento] = useState(0);
  const [ideiasConcluidas, setIdeiasConcluidas] = useState(0);
  const [proximosPosts, setProximosPosts] = useState<any[]>([]);

  const { user } = useUser();

  useFocusEffect(
    useCallback(() => {
      const fetchIdeias = async () => {
        try {
          const token = await getToken();

          if (!token) {
            throw new Error('Token não encontrado. Faça login novamente.');
          }

          const response = await api.get('/getAllPosts', {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          const posts = response.data.posts;

          // Estatísticas dos posts
          const planejadas = posts.filter(
            (post: any) => post.status === 'Planejado'
          ).length;

          const emAndamento = posts.filter(
            (post: any) => post.status === 'Em andamento'
          ).length;

          const concluidas = posts.filter(
            (post: any) => post.status === 'Postado'
          ).length;

          setIdeiasPlanejadas(planejadas);
          setIdeiasEmAndamento(emAndamento);
          setIdeiasConcluidas(concluidas);

          // Filtra e ordena os próximos posts
          const agora = Date.now();

          const proximos = posts
            .filter((post: any) => {
              const data = new Date(post.date).getTime();

              return (
                post.status !== 'Postado' &&
                !isNaN(data) &&
                data >= agora
              );
            })
            .sort((a: any, b: any) => {
              return (
                new Date(a.date).getTime() -
                new Date(b.date).getTime()
              );
            })
            .slice(0, 4);

          setProximosPosts(proximos);

        } catch (error: any) {
          console.error(
            'Erro ao buscar posts:',
            error.response?.status,
            error.response?.data ?? error.message
          );
        }
      };

      fetchIdeias();
    }, [])
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-7 pb-6"
      >

        {/* HEADER */}
        <View className="flex-row items-center justify-between mt-2">
          <View className="flex-1">
            <Text className="text-3xl text-[#1A1A1A]">
              Olá, <Text className="font-bold">{user?.firstName.split(' ')[0]}!</Text>
            </Text>

            <Text className="text-base mt-1">
              Comece a organizar as suas publicações.
            </Text>
          </View>

          <View className="flex-row items-center gap-4 ml-3">
            <UserCircleIcon
              size={39}
              color="#8B7CF6"
              weight="thin"
            />

            <NotificationDropdown />
          </View>
        </View>

        {/* RESUMO RÁPIDO */}
        <View className="rounded-2xl overflow-hidden mt-7">
          <LinearGradient
            colors={['#3B82F6', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View className="p-6">

              <Text className="text-white text-xl font-bold mb-9">
                Seu resumo rápido
              </Text>

              {/* ESTATÍSTICAS */}
              <View className="flex-row justify-between">

                {/* PLANEJADOS */}
                <View className="items-center">
                  <NoteBlankIcon
                    size={30}
                    color="white"
                    weight="regular"
                  />

                  <Text className="text-white font-bold text-sm mt-2">
                    Planejados
                  </Text>

                  <Text className="text-white text-3xl mt-1">
                    {ideiasPlanejadas}
                  </Text>
                </View>

                {/* EM ANDAMENTO */}
                <View className="items-center">
                  <NotePencilIcon
                    size={30}
                    color="white"
                    weight="regular"
                  />

                  <Text className="text-white font-bold text-sm mt-2">
                    Em andamento
                  </Text>

                  <Text className="text-white text-3xl mt-1">
                    {ideiasEmAndamento}
                  </Text>
                </View>

                {/* CONCLUÍDOS */}
                <View className="items-center">
                  <CheckSquareIcon
                    size={30}
                    color="white"
                    weight="regular"
                  />

                  <Text className="text-white font-bold text-sm mt-2">
                    Concluídos
                  </Text>

                  <Text className="text-white text-3xl mt-1">
                    {ideiasConcluidas}
                  </Text>
                </View>

              </View>

              {/* BOTÃO */}
              <Pressable
                className="bg-white rounded-2xl h-12 items-center justify-center mt-6"
              >
                <Text className="text-purple-500 text-lg" onPress={() => router.push("/(tabs)/analise")}>
                  Ver detalhes
                </Text>
              </Pressable>

            </View>
          </LinearGradient>
        </View>

        {/* BANCO DE IDEIAS */}
        <View className="flex-row items-center bg-white mt-6">

          {/* IMAGEM */}
          <View className="w-[120px] h-[120px] items-center justify-center">
            <Image
              source={require("@/assets/images-contentflow/idea-bank.png")}
              className="w-full h-full"
              resizeMode="contain"
            />
          </View>

          {/* CONTEÚDO */}
          <View className="flex-1 ml-3">

            <Text className="text-xl font-bold text-[#1A1A1A]">
              Banco de ideias
            </Text>

            <Text className="text-sm text-gray-500 mt-2 leading-5">
              Salve sua ideia de conteúdo
              para usar quando quiser.
            </Text>

            <Pressable className="flex-row items-center mt-3" onPress={() => router.push('/(tabs)/posts/ideias')}>
              <Text className="text-blue-500">
                Ver todas
              </Text>

              <CaretRightIcon
                size={16}
                color="#3B82F6"
              />
            </Pressable>

          </View>
        </View>

        {/* PRÓXIMOS POSTS */}
        <View className="px-5 mt-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold text-gray-900">
              Próximos posts
            </Text>

            <Pressable
              onPress={() => router.push('/(tabs)/posts')}
              className="flex-row items-center"
            >
              <Text className="text-[#7C3AED] font-semibold text-sm">
                Ver todos
              </Text>
              <CaretRightIcon size={16} color="#7C3AED" />
            </Pressable>
          </View>

          {proximosPosts.length > 0 ? (
            <View className="gap-2">
              {proximosPosts.map((post) => (
                <PostCard
                  key={post.id}
                  title={post.title}
                  date={post.date}
                  status={
                    <CardStatusPost
                      status={post.status}
                      size="small"
                    />
                  }
                  action="navigate"
                  onPress={() =>
                    router.push({
                      pathname: '/(details)/post/detalhes/[id]',
                      params: { id: post.id },
                    })
                  }
                />
              ))}
            </View>
          ) : (
            <View className="bg-white rounded-2xl p-4 items-center">
              <Image
                source={require('@/assets/images-contentflow/empty-next-posts.png')}
                className="w-full h-40"
                resizeMode="contain"
              />

              <Text className="text-gray-900 font-bold text-base mt-2">
                Nenhum post próximo
              </Text>

              <Text className="text-gray-500 text-sm text-center mt-1">
                Seus próximos posts aparecerão aqui.
              </Text>
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
