import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TRIUMPHANT STANCE During your turn, whenever this character banishes another character in a challenge, chosen opposing character can't challenge during their next turn.
// flavor_text: With dangers multiplying all around, the pride needs its guardian.

export default class SimbaRightfulKing extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '193_INK',
            internalName: 'simba_rightful king',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TRIUMPHANT STANCE] During your turn, whenever this character banishes another character in a challenge, chosen opposing character can\'t challenge during their next turn.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.controller === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect({
                    title: 'Can\'t challenge during their next turn.',
                    when: {
                        onBeginRound: (_event, effectContext) =>
                            effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].controller,
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                    }),
                }),
            },
        });
    }
}
