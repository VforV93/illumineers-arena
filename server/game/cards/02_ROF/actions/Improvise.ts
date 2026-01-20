import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType } from '../../../core/Constants';

export default class Improvise extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '99_ROF',
            internalName: 'improvise',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.setActionAbility({
            title: 'Chosen character gets +1 this turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Give +1 strength']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Character,
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            effect: AbilityHelper.ongoingEffects.modifyStats({
                                strength: 1,
                                willpower: 0,
                                lore: 0,
                                moveCost: 0,
                                singerValue: 0
                            })
                        })
                    }),
                })
            })
        });
    }
}
