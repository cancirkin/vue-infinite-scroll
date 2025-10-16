import { ref } from 'vue'
import { defineStore } from 'pinia'
import { useFetch } from '@vueuse/core'

export const usePostsStore = defineStore('posts', () => {
  const posts = ref([])
  const totalPosts = ref(0)
  const limit = 30

  const fetchPosts = async (page = 1, insertBefore = false) => {
    const skip = page * limit
    try {
      const { data } = await useFetch(
        `https://dummyjson.com/posts?limit=${limit}&skip=${skip}`,
      ).json()

      posts.value = insertBefore
        ? [...data.value.posts, ...posts.value]
        : [...posts.value, ...data.value.posts]
      totalPosts.value = data.value.total || 0
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
  }

  return { posts, totalPosts, limit, fetchPosts }
})
