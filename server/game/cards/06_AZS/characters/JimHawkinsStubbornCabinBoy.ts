import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JimHawkinsStubbornCabinBoy extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '173_AZS',
            internalName: 'jim hawkins_stubborn cabin boy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[COME ON, COME ON, COME ON!] During your turn, whenever a card is put into your inkwell, this character gains Challenger +2 this turn.',
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
            })),
        });
    }
}
