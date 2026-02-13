import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class CalhounCourageousRescuer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '26_ARI',
            internalName: 'calhoun_courageous rescuer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BACK TO START POSITIONS!] Whenever this character challenges another character, you may return a Racer character card from your discard to your hand.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets?.some((t) => t.isCharacter())
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Racer),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
