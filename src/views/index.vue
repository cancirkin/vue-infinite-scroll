<template>
  <div class="text-center margin-block-start-8">
    <button
      v-if="showLoadPreviousBtn"
      @click="loadPreviousPosts"
      class="padding-inline-4 padding-block-1"
    >
      Show More
    </button>
    <div v-intersection-observer="onIntersectPrevious"></div>
  </div>
  <div class="grid-auto-fit margin-block-start-8">
    <blog-card v-for="post in store.posts" :key="post.id" :post="post" />
  </div>
  <div v-if="!loading" v-intersection-observer="onIntersectNext"></div>
</template>

<script setup>
//Core
import { onMounted, shallowRef, nextTick } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()

//Components
import BlogCard from '@/components/home/BlogCard.vue'

//Store
import { usePostsStore } from '@/stores/posts'
const store = usePostsStore()

//VueUse
import { vIntersectionObserver } from '@vueuse/components'

//Data
const loading = shallowRef(true)
const loadedPages = shallowRef({
  min: 1,
  max: 1,
})
const showLoadPreviousBtn = shallowRef(false)
const isPreviousIntersectActive = shallowRef(false)

//Lifecycle
onMounted(async () => {
  init()
})

//Methods
const init = async () => {
  await withLoading(async () => {
    const initialPage = setPageFromQuery()
    checkShowLoadPreviousBtn(initialPage)
    await store.fetchPosts(initialPage)
    checkPageHasPosts()
  })
}

const onIntersectNext = async (e) => {
  const canLoadMore =
    !loading.value && e[0].isIntersecting && store.limit * loadedPages.max < store.totalPosts

  if (canLoadMore) {
    await withLoading(async () => {
      loadedPages.max++
      setRouteParams(loadedPages.max)
      await store.fetchPosts(loadedPages.max)
    })
  }
}

const withLoading = async (callback) => {
  loading.value = true
  try {
    await callback()
  } finally {
    loading.value = false
  }
}

const setRouteParams = (page) => {
  router.replace({ query: { page } })
}

const setPageFromQuery = () => {
  const queryPage = Number(router.currentRoute.value.query.page)
  const maxAllowedPage = 100

  if (queryPage >= 1 && queryPage < maxAllowedPage) {
    loadedPages.min = queryPage
    loadedPages.max = queryPage
    return queryPage
  } else {
    if (queryPage > maxAllowedPage || isNaN(queryPage)) {
      setRouteParams(1)
    }
    return 1
  }
}

const checkShowLoadPreviousBtn = (page) => {
  showLoadPreviousBtn.value = page > 1
}

const preserveScrollPosition = async (callback) => {
  const currentScrollTop = window.scrollY
  const currentScrollHeight = document.documentElement.scrollHeight

  await callback()
  await nextTick()

  const newScrollHeight = document.documentElement.scrollHeight
  const heightDifference = newScrollHeight - currentScrollHeight
  window.scrollTo(0, currentScrollTop + heightDifference)
}

const loadPreviousPosts = async () => {
  if (loadedPages.min <= 1) return

  await preserveScrollPosition(async () => {
    await withLoading(async () => {
      loadedPages.min--
      setRouteParams(loadedPages.min)
      await store.fetchPosts(loadedPages.min, true)
    })
  })

  showLoadPreviousBtn.value = false
  isPreviousIntersectActive.value = true
}

const onIntersectPrevious = async (e) => {
  const shouldLoadPrevious =
    !loading.value && e[0].isIntersecting && isPreviousIntersectActive.value

  if (!shouldLoadPrevious) return

  if (loadedPages.min <= 1) {
    isPreviousIntersectActive.value = false
    return
  }

  await preserveScrollPosition(async () => {
    await withLoading(async () => {
      loadedPages.min--
      setRouteParams(loadedPages.min)
      await store.fetchPosts(loadedPages.min, true)
    })
  })
}

const checkPageHasPosts = () => {
  if (store.posts.length === 0) {
    loadedPages.max = 0
    loadedPages.min = 0
    setRouteParams(1)
    showLoadPreviousBtn.value = false
  }
}
</script>
