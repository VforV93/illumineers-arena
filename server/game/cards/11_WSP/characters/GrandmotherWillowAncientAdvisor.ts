import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GrandmotherWillowAncientAdvisor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '13_WSP',
            internalName: 'grandmother willow_ancient advisor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SMOOTH THE WAY] Once during your turn, you pay 1 <INK_COST> less for the next character you play this turn.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                cardTypeFilter: CardType.Character,
                limit: AbilityLimit.perRound(1),
                amount: 1
            })
        });
    }
}
