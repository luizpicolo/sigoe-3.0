<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { findPublic } from '@/services/incidents'
import { formatDate, formatTime } from '@/utils'

const route = useRoute()
const incident = ref(null)
const loading = ref(true)
const errorMessage = ref('')
const sanctionLabels = {
  verbal_warning: 'Advertência verbal',
  written_warning: 'Advertência escrita',
  suspension: 'Suspensão',
  quitting_school: 'Desligamento'
}

onMounted(async () => {
  try {
    incident.value = (await findPublic(route.params.token)).incident
  } catch (error) {
    errorMessage.value = error.response?.data?.error || 'Link inválido ou expirado.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="min-h-screen bg-gray-50 p-4 sm:p-8">
    <section class="mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-sm">
      <h1 class="mb-6 text-2xl font-bold text-gray-900">Detalhes da ocorrência</h1>
      <p v-if="loading" class="text-gray-600">Carregando ocorrência...</p>
      <p v-else-if="errorMessage" class="rounded-md bg-red-50 p-4 text-red-700">{{ errorMessage }}</p>
      <template v-else-if="incident">
        <dl class="divide-y divide-gray-200">
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Estudante</dt><dd class="sm:col-span-2">{{ incident.student?.name || 'Não informado' }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">R.A.</dt><dd class="sm:col-span-2">{{ incident.student?.ra || 'Não informado' }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Curso</dt><dd class="sm:col-span-2">{{ incident.course?.name || 'Não informado' }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Turma</dt><dd class="sm:col-span-2">{{ incident.school_group?.name || incident.school_group?.identifier || 'Não informado' }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Campus</dt><dd class="sm:col-span-2">{{ incident.course?.polo?.name || 'Não informado' }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Data</dt><dd class="sm:col-span-2">{{ formatDate(incident.date_incident) }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Horário</dt><dd class="sm:col-span-2">{{ formatTime(incident.time_incident) }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Tipo</dt><dd class="sm:col-span-2">{{ incident.type_incident?.name || 'Não informado' }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Responsável pelo registro</dt><dd class="sm:col-span-2">{{ incident.assistant?.name || 'Não informado' }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Situação</dt><dd class="sm:col-span-2">{{ incident.is_resolved === 'yes_' ? 'Resolvida' : 'Pendente' }}</dd></div>
          <div class="grid gap-1 py-3 sm:grid-cols-3"><dt class="font-medium text-gray-500">Sanção</dt><dd class="sm:col-span-2">{{ sanctionLabels[incident.sanction] || 'Nenhuma sanção aplicada' }}</dd></div>
        </dl>
        <h2 class="mt-6 mb-2 text-lg font-semibold">Descrição da ocorrência</h2>
        <p class="whitespace-pre-wrap rounded-md bg-gray-50 p-4 text-gray-700">{{ incident.description || 'Não informado' }}</p>
        <div v-if="incident.student_duties?.length" class="mt-6"><h2 class="mb-2 text-lg font-semibold">Direitos e deveres</h2><ul class="list-disc space-y-1 pl-5"> <li v-for="item in incident.student_duties" :key="item.id">{{ item.item }}</li></ul></div>
        <div v-if="incident.prohibition_and_responsibilities?.length" class="mt-6"><h2 class="mb-2 text-lg font-semibold">Proibições</h2><ul class="list-disc space-y-1 pl-5"> <li v-for="item in incident.prohibition_and_responsibilities" :key="item.id">{{ item.item }}</li></ul></div>
        <div v-if="incident.soluction" class="mt-6"><h2 class="mb-2 text-lg font-semibold">Descrição da solução</h2><p class="whitespace-pre-wrap rounded-md bg-gray-50 p-4 text-gray-700">{{ incident.soluction }}</p></div>
      </template>
    </section>
  </main>
</template>
