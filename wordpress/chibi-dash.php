<?php
/**
 * Plugin Name: Chibi Dash – Đường đua kỳ thú
 * Description: Chèn game đua nhân vật vào trang bằng shortcode [chibi_dash].
 * Version: 1.11.1
 * Requires at least: 5.5
 */
defined( 'ABSPATH' ) || exit;

function chibi_dash_render_game() {
    wp_enqueue_script( 'chibi-dash-embed', plugins_url( 'embed.js', __FILE__ ), array(), '1.0.0', true );
    $game_url = add_query_arg( 'v', '1.11.1', plugins_url( 'game/index.html', __FILE__ ) );
    return sprintf(
        '<iframe class="chibi-dash-game" src="%s" title="Chibi Dash – Đường đua kỳ thú" style="display:block;width:100%%;height:940px;border:0"></iframe>',
        esc_url( $game_url )
    );
}
add_shortcode( 'chibi_dash', 'chibi_dash_render_game' );
