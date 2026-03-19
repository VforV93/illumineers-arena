import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WinnieThePoohHunnyPirate extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '3_AZS',
            internalName: 'winnie the pooh_hunny pirate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WE\'RE PIRATES, YOU SEE] Whenever this character quests, you pay 1 less for the next Pirate character you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'pay 1 less for the next Pirate character',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    match: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate),
                    limit: AbilityLimit.perRound(1),
                    amount: 1,
                }),
            }),
        });
    }
}
