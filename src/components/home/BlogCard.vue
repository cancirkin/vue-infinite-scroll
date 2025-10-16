<template>
  <div class="blog-card padding-4">
    <h2 class="blog-card__title margin-block-end-2">{{ post.title }}</h2>
    <p class="blog-card__body">{{ post.body }}</p>
  </div>
</template>

<script setup>
defineProps({
  post: {
    type: Object,
    required: true,
  },
})
</script>
