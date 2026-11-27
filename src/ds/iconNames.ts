// Every Material Symbols Rounded icon the prototype uses. The self-hosted font is subset to
// exactly this list (scripts/subset-icons.mjs), so IconName keeps tsc from letting in an icon
// whose ligature would render as raw text. Keep sorted; re-run the script after editing.
export const ICON_NAMES = [
  'accessibility_new', 'account_balance_wallet', 'add', 'arrow_back', 'auto_awesome', 'autorenew',
  'battery_full', 'chat', 'check', 'check_circle', 'checkroom', 'chevron_right', 'close',
  'compare_arrows', 'done_all', 'event', 'event_busy', 'expand_less', 'expand_more', 'face',
  'fingerprint', 'flashlight_on', 'group', 'groups', 'home', 'how_to_vote', 'info', 'link', 'local_shipping', 'lock',
  'mail', 'menu_book', 'more_horiz', 'more_vert', 'palette', 'person_alert', 'open_in_new', 'photo_camera', 'picture_as_pdf', 'play_arrow', 'progress_activity', 'qr_code_2',
  'radio_button_checked', 'radio_button_unchecked', 'refresh', 'remove_circle_outline',
  'restart_alt', 'savings', 'schedule', 'sell', 'send', 'settings', 'share', 'shield_person',
  'shopping_bag', 'signal_cellular_alt', 'sms', 'sports_cricket', 'steps', 'storefront',
  'straighten', 'swap_horiz', 'thumb_down', 'thumb_up', 'trending_flat', 'tune', 'visibility',
  'visibility_off', 'wallpaper', 'wifi',
] as const

export type IconName = (typeof ICON_NAMES)[number]
