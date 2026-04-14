import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MotherGothelVainSorceress extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '64_ARI',
            internalName: 'mother gothel_vain sorceress'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NOW YOU\'VE UPSET ME] Whenever one of your characters challenges, you may move 1 damage counter from chosen character to chosen opposing character.',
            when: {
                onAttackDeclared: (event, context) => event.attack.attacker.owner === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 1,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}
