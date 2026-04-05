import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.)
//             INSPIRING VOICE Whenever you play a song, chosen character of yours gains Evasive until the start of your next turn.
export default class ArielAdventurousCollector extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '103_INK',
            internalName: 'ariel_adventurous collector',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[INSPIRING VOICE] Whenever you play a song, chosen character of yours gains Evasive until the start of your next turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isSong(),
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                    targetPlayer: ctx.player,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
                })),
            },
        });
    }
}
