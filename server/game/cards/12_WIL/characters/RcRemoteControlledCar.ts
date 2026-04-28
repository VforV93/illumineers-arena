import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { PlayerOrCardAbility } from '../../../core/ability/PlayerOrCardAbility';
import { QuestAction } from '../../../actions/QuestAction';
import { InitiateAttackAction } from '../../../actions/InitiateAttackAction';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Low Batteries\ This character can't quest or challenge unless you pay 1 {I}. (You pay this cost each time.)
// flavor_text: Racing around Andy's room is fun, but he <really> loves going off road.

export default class RcRemoteControlledCar extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '77_WIL',
            internalName: 'rc_remote-controlled car',
        };
    }

    public override getActions(): PlayerOrCardAbility[] {
        const allActions = super.getActions();
        const filteredActions = allActions.filter(
            (action) => !action.isQuestAction() && !action.isAttackAction()
        );
        filteredActions.push(
            new QuestAction(this.game, this, {
                additionalCosts: [AbilityHelper.costs.abilityActivationResourceCost(1)],
            })
        );
        filteredActions.push(
            new InitiateAttackAction(this.game, this, {
                additionalCosts: [AbilityHelper.costs.abilityActivationResourceCost(1)],
            })
        );
        return filteredActions;
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[LOW BATTERIES]',
            text: 'This character can\'t quest or challenge unless you pay 1 <INK_COST>. (You pay this cost each time.)',
        });
    }
}
