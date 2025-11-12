export interface CsFloatPurchasedType {
  trades: Trade[]
  count: number
}

export interface Trade {
  id: string
  created_at: string
  buyer_id: string
  buyer: Buyer
  seller_id: string
  seller: Seller
  contract_id: string
  accepted_at?: string
  state: string
  verification_mode: string
  steam_offer: SteamOffer
  verify_sale_at?: string
  verified_at?: string
  inventory_check_status: number
  trade_protection_ends_at?: string
  contract: Contract
  trade_url: string
  trade_token: string
  wait_for_cancel_ping: boolean
  is_settlement_period: boolean
}

export interface Buyer {
  avatar: string
  away: boolean
  flags: number
  online: boolean
  stall_public: boolean
  statistics: Statistics
  steam_id: string
  username: string
}

export interface Statistics {
  median_trade_time: number
  total_avoided_trades: number
  total_failed_trades: number
  total_trades: number
  total_verified_trades: number
}

export interface Seller {
  avatar: string
  away: boolean
  flags: number
  online: boolean
  stall_public: boolean
  statistics: Statistics2
  steam_id: string
  username: string
}

export interface Statistics2 {
  median_trade_time: number
  total_avoided_trades: number
  total_failed_trades: number
  total_trades: number
  total_verified_trades: number
}

export interface SteamOffer {
  id?: string
  state?: number
  is_from_seller: boolean
  can_cancel_at?: string
  sent_at?: string
  deadline_at?: string
  updated_at?: string
}

export interface Contract {
  id: string
  created_at: string
  type: string
  price: number
  state: string
  seller: Seller2
  reference: Reference
  item: Item
  is_seller: boolean
  min_offer_price?: number
  max_offer_discount?: number
  is_watchlisted: boolean
  watchers: number
  sold_at?: string
  private?: boolean
}

export interface Seller2 {
  away: boolean
  flags: number
  obfuscated_id: string
  online: boolean
  stall_public: boolean
  statistics: Statistics3
}

export interface Statistics3 {
  median_trade_time: number
  total_avoided_trades: number
  total_failed_trades: number
  total_trades: number
  total_verified_trades: number
}

export interface Reference {
  base_price: number
  float_factor?: number
  predicted_price: number
  quantity: number
  last_updated: string
}

export interface Item {
  asset_id: string
  def_index: number
  paint_index: number
  paint_seed: number
  float_value: number
  icon_url: string
  d_param: string
  is_stattrak: boolean
  is_souvenir: boolean
  rarity: number
  quality: number
  market_hash_name: string
  tradable: number
  inspect_link: string
  cs2_screenshot_id?: string
  cs2_screenshot_at: string
  is_commodity: boolean
  type: string
  rarity_name: string
  type_name: string
  item_name: string
  wear_name: string
  description: string
  blue_gem?: BlueGem
  serialized_inspect: string
  gs_sig: string
  keychains?: Keychain[]
  collection?: string
  stickers?: Sticker[]
  low_rank?: number
  high_rank?: number
  phase?: string
}

export interface BlueGem {
  backside_blue: number
  backside_purple: number
  backside_gold: number
  playside_blue: number
  playside_purple: number
  playside_gold: number
}

export interface Keychain {
  stickerId: number
  slot: number
  offset_x: number
  offset_y: number
  offset_z: number
  pattern: number
  icon_url: string
  name: string
  reference: Reference2
}

export interface Reference2 {
  price: number
  quantity: number
  updated_at: string
}

export interface Sticker {
  stickerId: number
  slot: number
  icon_url: string
  name: string
  reference: Reference3
  offset_x?: number
  offset_y?: number
  wear?: number
  rotation?: number
}

export interface Reference3 {
  price: number
  quantity: number
  updated_at: string
}
