// rules_text: SLAYER OF DRAGONS When you play this character, banish chosen opposing Dragon character. PRESSING THE ADVANTAGE Whenever he challenges a damaged character, ready this character after the challenge.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PrincePhillipSwordsmanOfTheRealm extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '83_SSK',
            internalName: 'prince phillip_swordsman of the realm',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SLAYER OF DRAGONS] When you play this character, banish chosen opposing Dragon character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Dragon),
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });

        registrar.addTriggeredAbility({
            title: '[PRESSING THE ADVANTAGE] Whenever he challenges a damaged character, ready this character after the challenge.',
            when: {
                [EventName.OnAttackCompleted]: (event, context) =>
                    event.attack.attacker === context.source && event.attack.challengedDamagedCharacter,
            },
            immediateEffect: AbilityHelper.immediateEffects.ready(),
        });
    }
}
