import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive ... SCORNFUL TAUNT Whenever you play an action that isn't a song, chosen opposing character gains Reckless during their next turn.
export default class DonKarnageAirPirateLeader extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '108_JAF',
            internalName: 'don karnage_air pirate leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SCORNFUL TAUNT] Whenever you play an action that isn\'t a song, chosen opposing character gains Reckless during their next turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.owner &&
                    event.card.isAction() &&
                    !event.card.isSong()
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((_context) => ({
                    title: 'Chosen opposing character gains Reckless during their next turn.',
                    when: {
                        onBeginRound: (_event, effectContext) =>
                            effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].owner,
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless }),
                    }),
                })),
            },
        });
    }
}
