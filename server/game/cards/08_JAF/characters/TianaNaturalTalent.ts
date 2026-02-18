import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CAPTIVATING MELODY Whenever you play a song, each opposing character gets -1 until the start of your next turn.
export default class TianaNaturalTalent extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '9_JAF',
            internalName: 'tiana_natural talent',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[CAPTIVATING MELODY] Whenever you play a song, each opposing character gets -1 <STRENGTH> until the start of your next turn.',
            when: {
                onCardPlayed: (event, context) => event.card.controller === context.source.controller && event.card.isSong()
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                targetPlayer: context.player,
                target: context.player.opponent.getPlayCharacters({ arena: ZoneName.Character }),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: -1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),

            // AbilityHelper.immediateEffects.sequential((context) => {
            //     const opposingCharacters = context.player.opponent.getPlayCharacters({
            //         arena: ZoneName.Character,
            //     });
            //     return opposingCharacters.map((card) =>
            //         AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
            //             target: card,
            //             targetPlayer: ctx.player,
            //             effect: AbilityHelper.ongoingEffects.modifyStats({
            //                 strength: -1,
            //                 willpower: 0,
            //                 lore: 0,
            //                 moveCost: 0,
            //                 singerValue: 0,
            //             }),
            //         }))
            //     );
            // }),
        });
    }
}
