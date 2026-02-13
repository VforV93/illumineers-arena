import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class JoeyBluePigeon extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '36_JAF',
            internalName: 'joey_blue pigeon',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I\'VE GOT JUST THE THING] Whenever this character quests, you may remove up to 1 damage from each of your characters with Bodyguard.',
            when: {
                onQuest: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                const bodyguardCharactersWithDamage = context.source.owner.getPlayCharacters().filter((card) =>
                    card.damage > 0 && card.hasSomeKeyword(KeywordName.Bodyguard)
                );
                const bodyguardCharacterCount = bodyguardCharactersWithDamage.length;
                return {
                    amountToDistribute: bodyguardCharacterCount,
                    maxPerTarget: 1,
                    canDistributeLess: true,
                    canChooseNoTargets: true,
                    controller: RelativePlayer.Self,
                    cardTypeFilter: CardType.Character,
                    cardCondition: (card) => card.owner === context.source.owner && card.isCharacter() && card.damage > 0 && card.hasSomeKeyword(KeywordName.Bodyguard),
                    isRemoving: true,
                    maxTargets: bodyguardCharacterCount
                };
            })
        });
    }
}
