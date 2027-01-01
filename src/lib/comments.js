import { supabase } from './supabase'

// every call goes through a database function, which applies the access rules (see supabase/schema.sql)
const call = async (name, args) => {
  if (!supabase) throw new Error('Comments are not switched on yet. Add your Supabase keys (see README).')
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw new Error(/fetch|network/i.test(error.message) ? 'Could not reach the server. Check your connection and try again.' : error.message)
  return data
}
export const commentPage = (article, before, size) => call('comment_page', { article, before_id: before, page_size: size })
export const replyPage = (thread, after, size) => call('reply_page', { thread, after_id: after, page_size: size })
export const postComment = (article, body, parent = null) => call('post_comment', { p_article: article, p_body: body, p_parent: parent })
export const deleteComment = (id) => call('delete_comment', { p_id: id })
