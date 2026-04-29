import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: Challenger +2 (While challenging, this character gets +2.) Resist +2 (Damage dealt to this character is reduced by 2.) YOU GAVE IT YOUR BEST During your turn, whenever this character banishes another character in a challenge, you may draw a card.

export default class RayaUnstoppableForce extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '193_URS',
            internalName: 'raya_unstoppable force',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addTriggeredAbility({
            title: 'YOU GAVE IT YOUR BEST',
            optional: true,
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
