import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class RobinHoodEphemeralArcher extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '171_WHI',
            internalName: 'robin hood_ephemeral archer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[EXPERT SHOT] Whenever this character quests, if there\'s a card under him, deal 1 damage to up to 2 chosen characters.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.hasCardUnder(),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.UpTo,
                    numCards: 2,
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 })
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
