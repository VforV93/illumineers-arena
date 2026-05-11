#!/usr/bin/env python3
"""
Legacy Discord guild roles utilities.
Converted from TypeScript `discord-roles-legacy.ts` for Python execution.

This script can be run standalone to retrieve Discord guild roles with fallback logic.
"""

import os
import sys
import json
import logging
from typing import Optional, Dict, List, Any, Tuple
import requests

# Configure logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

DISCORD_API_BASE = 'https://discord.com/api/v10'


class DiscordRole:
    """Discord role data structure."""
    def __init__(self, data: Dict[str, Any]):
        self.id = data.get('id')
        self.name = data.get('name')
        self.color = data.get('color')
        self.hoist = data.get('hoist', False)
        self.icon = data.get('icon')
        self.unicode_emoji = data.get('unicode_emoji')
        self.position = data.get('position')
        self.permissions = data.get('permissions')
        self.managed = data.get('managed', False)
        self.mentionable = data.get('mentionable', False)
        self.tags = data.get('tags')
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary."""
        return {
            'id': self.id,
            'name': self.name,
            'color': self.color,
            'hoist': self.hoist,
            'icon': self.icon,
            'unicode_emoji': self.unicode_emoji,
            'position': self.position,
            'permissions': self.permissions,
            'managed': self.managed,
            'mentionable': self.mentionable,
            'tags': self.tags
        }


def _get_guild_roles(
    guild_id: str,
    bot_token: str,
) -> List[DiscordRole]:
    """
    Fetch all roles for a Discord guild.
    
    Args:
        guild_id: The Discord guild (server) ID
        bot_token: The Discord bot token
    
    Returns:
        List of DiscordRole objects
    
    Raises:
        ValueError: If bot token is not provided
        requests.RequestException: If the API request fails
    """
    if not bot_token:
        raise ValueError('Bot token is required')
    
    auth_header = f'Bot {bot_token}'
    url = f'{DISCORD_API_BASE}/guilds/{guild_id}/roles'
    
    headers = {
        'Authorization': auth_header
    }
    
    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        
        roles_data = response.json()
        return [DiscordRole(role_data) for role_data in roles_data]
    
    except requests.exceptions.HTTPError as e:
        status = e.response.status_code
        status_text = e.response.reason
        try:
            error_data = e.response.json()
        except:
            error_data = e.response.text
        
        # Provide more specific error messages
        if status == 401:
            logger.error('Discord API authentication failed - invalid token', extra={
                'status': status,
                'status_text': status_text,
                'guild_id': guild_id,
                'hint': 'Check if bot token is valid and bot is in the guild'
            })
        elif status == 403:
            logger.error('Discord API forbidden - missing permissions', extra={
                'status': status,
                'status_text': status_text,
                'guild_id': guild_id,
                'error_data': error_data,
                'hint': 'Bot may need "View Server" or "Manage Roles" permission'
            })
        elif status == 404:
            logger.error('Discord API not found - guild or bot not found', extra={
                'status': status,
                'status_text': status_text,
                'guild_id': guild_id,
                'hint': 'Bot may not be in the guild or guild ID may be incorrect'
            })
        else:
            logger.error('Discord API error fetching guild roles', extra={
                'status': status,
                'status_text': status_text,
                'guild_id': guild_id,
                'error_data': error_data
            })
        
        raise
    
    except requests.exceptions.RequestException as e:
        logger.error('Error fetching guild roles', extra={
            'error': str(e),
            'guild_id': guild_id,
        })
        raise


def fetch_guild_roles_with_fallback(
    guild_id: str,
    bot_token: str,
) -> Tuple[List[DiscordRole], bool]:
    """
    Fetch guild roles using only a bot token.
    
    Args:
        guild_id: The Discord guild (server) ID
        bot_token: Bot token to use for fetching roles
    
    Returns:
        Tuple of (roles list, roles_fetched boolean)
    """
    roles: List[DiscordRole] = []
    roles_fetched = False

    try:
        logger.debug('Attempting to fetch guild roles with bot token', extra={'guild_id': guild_id})
        roles = _get_guild_roles(guild_id, bot_token)
        roles_fetched = True
        logger.debug('Successfully fetched guild roles with bot token', extra={
            'guild_id': guild_id,
            'role_count': len(roles)
        })
    except Exception as error:
        if isinstance(error, requests.exceptions.HTTPError):
            try:
                error_data = error.response.json()
            except:
                error_data = error.response.text

            logger.warning('Could not fetch guild roles with bot token', extra={
                'guild_id': guild_id,
                'status': error.response.status_code,
                'status_text': error.response.reason,
                'error_data': error_data
            })
        else:
            logger.warning('Could not fetch guild roles', extra={
                'guild_id': guild_id,
                'error': str(error)
            })

    return roles, roles_fetched


def main():
    """Main function to run the script standalone."""
    import argparse
    
    parser = argparse.ArgumentParser(
        description='Fetch Discord guild roles using a bot token'
    )
    parser.add_argument(
        '--guild-id',
        type=str,
        default=os.getenv('DISCORD_GUILD_ID', '1441407472601399328'),
        help='Discord guild (server) ID (default: from DISCORD_GUILD_ID env var or hardcoded)'
    )
    parser.add_argument(
        '--bot-token',
        type=str,
        default=os.getenv('DISCORD_BOT_TOKEN'),
        help='Bot token (default: from DISCORD_BOT_TOKEN env var)'
    )
    parser.add_argument(
        '--output',
        type=str,
        choices=['json', 'pretty'],
        default='pretty',
        help='Output format (default: pretty)'
    )
    
    args = parser.parse_args()
    
    if not args.bot_token:
        logger.error('Bot token is required. Provide --bot-token or set DISCORD_BOT_TOKEN env var.')
        sys.exit(1)
    
    if not args.guild_id:
        logger.error('Guild ID is required. Provide --guild-id or set DISCORD_GUILD_ID env var.')
        sys.exit(1)
    
    logger.info(f'Fetching roles for guild: {args.guild_id}')
    
    try:
        roles, roles_fetched = fetch_guild_roles_with_fallback(
            guild_id=args.guild_id,
            bot_token=args.bot_token,
        )
        
        if roles_fetched:
            logger.info(f'Successfully fetched {len(roles)} roles')
            
            if args.output == 'json':
                roles_dict = [role.to_dict() for role in roles]
                print(json.dumps({
                    'roles_fetched': True,
                    'role_count': len(roles),
                    'roles': roles_dict
                }, indent=2))
            else:
                print(f'\n✓ Successfully fetched {len(roles)} roles\n')
                print('Roles:')
                print('-' * 80)
                for role in sorted(roles, key=lambda r: r.position, reverse=True):
                    print(f"  [{role.position:3d}] {role.name:30s} (ID: {role.id})")
                    if role.color:
                        print(f"        Color: #{role.color:06x}")
                    if role.mentionable:
                        print(f"        Mentionable: Yes")
                    if role.managed:
                        print(f"        Managed: Yes")
                    print()
        else:
            logger.warning('Failed to fetch roles')
            if args.output == 'json':
                print(json.dumps({
                    'roles_fetched': False,
                    'role_count': 0,
                    'roles': []
                }, indent=2))
            else:
                print('\n✗ Failed to fetch roles\n')
            sys.exit(1)
    
    except Exception as e:
        logger.exception('Unexpected error occurred')
        sys.exit(1)


if __name__ == '__main__':
    main()
