import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, DamageCounterType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterCard } from '../../../core/card/propertyMixins/CharacterProperties';
import type { AbilityContext } from '../../../core/ability/AbilityContext';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class CantHoldItBackAnymore extends SongCard {
    protected override getImplementationId() {
        return {
            id: '62_WHI',
            internalName: 'can\'t hold it back anymore',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Exert chosen opposing character. Move all damage counters from all other characters to that character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move all damage counters from all other characters to that character',
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    const exertedCharacter = ifYouDoContext.target;

                    // Get all characters in play from both players
                    const allCharacters = context.game.getPlayers().flatMap((player) =>
                        player.getPlayCharacters()
                    ) as ICharacterCard[];

                    // Filter out the exerted character and get only those with damage
                    const otherCharactersWithDamage = allCharacters.filter(
                        (card) => card.uuid !== exertedCharacter.uuid && card.damage > 0
                    );

                    // Calculate total damage on all other characters
                    const totalDamage = otherCharactersWithDamage.reduce((sum, card) => sum + card.damage, 0);

                    if (totalDamage === 0) {
                        return [];
                    }

                    // First, heal all other characters (removing their damage)
                    const healEffects = otherCharactersWithDamage.map((card) =>
                        AbilityHelper.immediateEffects.heal<AbilityContext<SongCard>>({
                            target: card,
                            amount: card.damage
                        })
                    );

                    // Then, add the damage to the exerted character
                    const damageEffect = AbilityHelper.immediateEffects.damageCounter<AbilityContext<SongCard>>({
                        type: DamageCounterType.Move,
                        amount: totalDamage,
                        target: exertedCharacter
                    });

                    return [...healEffects, damageEffect];
                })
            })
        });
    }
}

